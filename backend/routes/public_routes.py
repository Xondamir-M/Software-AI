from datetime import date
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models import Retailer, Branch, Brochure, Offer
from app.schemas import (
    RetailerOut, BranchOut, BrochureOut, OfferOut,
    ChatMessage, ChatReply, BasketRequest,
)
from app.ai import ask_assistant

router = APIRouter(prefix="/api", tags=["public"])


def _active_offer_filter():
    today = date.today()
    return (Offer.approval_status == "approved") & (
        (Offer.valid_until == None) | (Offer.valid_until >= today)  # noqa: E711
    )


@router.get("/retailers", response_model=list[RetailerOut])
async def list_retailers(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Retailer).where(Retailer.is_active == True)  # noqa: E712
    )
    return result.scalars().all()


@router.get("/retailers/{slug}/branches", response_model=list[BranchOut])
async def list_branches(slug: str, db: AsyncSession = Depends(get_db)):
    r = await db.execute(select(Retailer).where(Retailer.slug == slug))
    retailer = r.scalar_one_or_none()
    if not retailer:
        return []
    b = await db.execute(
        select(Branch).where(Branch.retailer_id == retailer.id)
    )
    return b.scalars().all()


@router.get("/branches", response_model=list[BranchOut])
async def all_branches(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Branch).where(Branch.latitude != None)  # noqa: E711
    )
    return result.scalars().all()


@router.get("/brochures", response_model=list[BrochureOut])
async def list_brochures(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Brochure).order_by(Brochure.created_at.desc())
    )
    return result.scalars().all()


@router.get("/offers", response_model=list[OfferOut])
async def list_offers(
    q: str | None = None,
    retailer_id: str | None = None,
    category: str | None = None,
    max_price: float | None = None,
    min_discount: float | None = None,
    sort: str = "cheapest",
    limit: int = Query(50, le=200),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Offer).where(_active_offer_filter())

    if q:
        pattern = f"%{q}%"
        stmt = stmt.where(
            (Offer.product_name_original.ilike(pattern))
            | (Offer.product_name_normalized.ilike(pattern))
        )
    if retailer_id:
        stmt = stmt.where(Offer.retailer_id == retailer_id)
    if category:
        stmt = stmt.where(Offer.category == category)
    if max_price is not None:
        stmt = stmt.where(Offer.promotional_price <= max_price)
    if min_discount is not None:
        stmt = stmt.where(Offer.discount_percentage >= min_discount)

    if sort == "cheapest":
        stmt = stmt.order_by(Offer.promotional_price.asc())
    elif sort == "expensive":
        stmt = stmt.order_by(Offer.promotional_price.desc())
    elif sort == "discount":
        stmt = stmt.order_by(Offer.discount_percentage.desc().nulls_last())
    elif sort == "expiring":
        stmt = stmt.order_by(Offer.valid_until.asc().nulls_last())
    else:
        stmt = stmt.order_by(Offer.created_at.desc())

    stmt = stmt.limit(limit)
    result = await db.execute(stmt)
    return result.scalars().all()


@router.get("/offers/{offer_id}", response_model=OfferOut)
async def get_offer(offer_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Offer).where(Offer.id == offer_id))
    offer = result.scalar_one_or_none()
    if not offer:
        raise HTTPException(404, "Offer not found")
    return offer


@router.post("/assistant/chat", response_model=ChatReply)
async def chat(payload: ChatMessage, db: AsyncSession = Depends(get_db)):
    stmt = select(Offer).where(_active_offer_filter()).limit(200)
    result = await db.execute(stmt)
    offers = result.scalars().all()

    r = await db.execute(select(Retailer))
    retailers_by_id = {retailer.id: retailer.name for retailer in r.scalars().all()}

    context = [
        {
            "product_name_original": o.product_name_original,
            "brand": o.brand,
            "promotional_price": o.promotional_price,
            "quantity": o.quantity,
            "unit": o.unit,
            "valid_until": o.valid_until.isoformat() if o.valid_until else None,
            "retailer_name": retailers_by_id.get(o.retailer_id, "unknown"),
        }
        for o in offers
    ]
    reply = await ask_assistant(payload.message, context)
    return ChatReply(reply=reply, offers=[OfferOut.model_validate(o) for o in offers[:5]])


@router.post("/basket/optimize")
async def optimize_basket(payload: BasketRequest, db: AsyncSession = Depends(get_db)):
    plan = []
    total = 0.0
    for item in payload.items:
        stmt = (
            select(Offer)
            .where(_active_offer_filter())
            .where(Offer.product_name_original.ilike(f"%{item.product_name}%"))
            .order_by(Offer.promotional_price.asc())
            .limit(1)
        )
        result = await db.execute(stmt)
        offer = result.scalar_one_or_none()
        if offer:
            plan.append({
                "requested": item.product_name,
                "quantity": item.quantity,
                "matched_offer": OfferOut.model_validate(offer).model_dump(),
            })
            total += offer.promotional_price * item.quantity
        else:
            plan.append({
                "requested": item.product_name,
                "quantity": item.quantity,
                "matched_offer": None,
            })
    return {
        "plan": plan,
        "total": total,
        "within_budget": payload.budget is None or total <= payload.budget,
        "budget": payload.budget,
    }