import os
import uuid
from pathlib import Path
from datetime import datetime
from fastapi import (
    APIRouter, Depends, UploadFile, File, Form,
    HTTPException, BackgroundTasks,
)
from sqlalchemy import select, func as f
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db, SessionLocal
from app.models import User, Retailer, Brochure, Offer, Branch, CollectionJob
from app.schemas import BrochureOut, OfferOut, OfferUpdate
from app.auth import get_current_admin
from app.ai import extract_offers_from_file
from app.collectors import KorzinkaCollector
from app.config import settings

router = APIRouter(prefix="/api/admin", tags=["admin"])

ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png", ".webp"}
MAX_FILE_SIZE = 15 * 1024 * 1024


async def _process_brochure(brochure_id: str, retailer_id: str, file_path: str):
    async with SessionLocal() as db:
        brochure = await db.get(Brochure, brochure_id)
        if not brochure:
            return
        try:
            extracted = await extract_offers_from_file(file_path)
        except Exception as exc:
            print("AI extraction failed:", exc)
            brochure.status = "failed"
            await db.commit()
            return

        for item in extracted:
            if not item.get("promotional_price"):
                continue
            db.add(Offer(
                brochure_id=brochure_id,
                retailer_id=retailer_id,
                product_name_original=item.get("product_name_original", ""),
                product_name_normalized=item.get("product_name_normalized"),
                brand=item.get("brand"),
                category=item.get("category"),
                quantity=item.get("quantity"),
                unit=item.get("unit"),
                regular_price=item.get("regular_price"),
                promotional_price=float(item["promotional_price"]),
                discount_percentage=item.get("discount_percentage"),
                valid_from=brochure.valid_from,
                valid_until=brochure.valid_until,
                confidence_score=float(item.get("confidence_score", 0.0)),
                source_document=Path(file_path).name,
                approval_status="pending",
            ))
        brochure.status = "processing"
        await db.commit()


@router.post("/brochures", response_model=BrochureOut)
async def upload_brochure(
    background: BackgroundTasks,
    retailer_id: str = Form(...),
    title: str = Form(...),
    valid_from: str | None = Form(None),
    valid_until: str | None = Form(None),
    source_url: str | None = Form(None),
    notes: str | None = Form(None),
    file: UploadFile = File(...),
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(400, f"File type not allowed: {ext}")

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(400, "File too large (max 15MB)")

    os.makedirs(settings.upload_dir, exist_ok=True)
    stored_name = f"{uuid.uuid4().hex}{ext}"
    stored_path = os.path.join(settings.upload_dir, stored_name)
    with open(stored_path, "wb") as out:
        out.write(contents)

    r = await db.execute(select(Retailer).where(Retailer.id == retailer_id))
    if not r.scalar_one_or_none():
        raise HTTPException(400, "Invalid retailer_id")

    brochure = Brochure(
        retailer_id=retailer_id,
        title=title,
        file_path=stored_path,
        source_url=source_url,
        valid_from=datetime.fromisoformat(valid_from).date() if valid_from else None,
        valid_until=datetime.fromisoformat(valid_until).date() if valid_until else None,
        notes=notes,
        status="processing",
    )
    db.add(brochure)
    await db.commit()
    await db.refresh(brochure)

    background.add_task(_process_brochure, brochure.id, retailer_id, stored_path)
    return brochure


@router.get("/offers", response_model=list[OfferOut])
async def admin_list_offers(
    status: str | None = None,
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Offer).order_by(Offer.created_at.desc()).limit(200)
    if status:
        stmt = stmt.where(Offer.approval_status == status)
    result = await db.execute(stmt)
    return result.scalars().all()


@router.patch("/offers/{offer_id}", response_model=OfferOut)
async def update_offer(
    offer_id: str,
    payload: OfferUpdate,
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Offer).where(Offer.id == offer_id))
    offer = result.scalar_one_or_none()
    if not offer:
        raise HTTPException(404, "Offer not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(offer, field, value)
    await db.commit()
    await db.refresh(offer)
    return offer


@router.post("/offers/{offer_id}/approve", response_model=OfferOut)
async def approve_offer(
    offer_id: str,
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Offer).where(Offer.id == offer_id))
    offer = result.scalar_one_or_none()
    if not offer:
        raise HTTPException(404, "Offer not found")
    offer.approval_status = "approved"
    await db.commit()
    await db.refresh(offer)
    return offer


@router.post("/offers/{offer_id}/reject", response_model=OfferOut)
async def reject_offer(
    offer_id: str,
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Offer).where(Offer.id == offer_id))
    offer = result.scalar_one_or_none()
    if not offer:
        raise HTTPException(404, "Offer not found")
    offer.approval_status = "rejected"
    await db.commit()
    await db.refresh(offer)
    return offer


@router.post("/collect/korzinka")
async def trigger_korzinka_collection(
    background: BackgroundTasks,
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    job = CollectionJob(retailer_slug="korzinka", status="running")
    db.add(job)
    await db.commit()
    await db.refresh(job)
    background.add_task(_run_korzinka_collection, job.id)
    return {"job_id": job.id, "status": "started"}


async def _run_korzinka_collection(job_id: str):
    async with SessionLocal() as db:
        job = await db.get(CollectionJob, job_id)
        if not job:
            return
        try:
            items = await KorzinkaCollector().fetch_offers()
            r = await db.execute(select(Retailer).where(Retailer.slug == "korzinka"))
            retailer = r.scalar_one_or_none()
            if not retailer:
                job.status = "failed"
                job.message = "Korzinka retailer not seeded"
                await db.commit()
                return
            created = 0
            for item in items:
                if not item.get("promotional_price"):
                    continue
                db.add(Offer(
                    retailer_id=retailer.id,
                    product_name_original=item["product_name_original"],
                    promotional_price=item["promotional_price"],
                    source_document=item.get("source_document"),
                    confidence_score=item.get("confidence_score", 0.5),
                    approval_status="pending",
                ))
                created += 1
            job.status = "completed"
            job.offers_found = created
            job.message = f"Fetched {len(items)} items, created {created} pending offers"
            job.finished_at = datetime.utcnow()
            await db.commit()
        except Exception as exc:
            job.status = "failed"
            job.message = str(exc)
            job.finished_at = datetime.utcnow()
            await db.commit()


@router.get("/jobs")
async def list_jobs(
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(CollectionJob).order_by(CollectionJob.started_at.desc()).limit(50)
    )
    jobs = result.scalars().all()
    return [
        {
            "id": j.id,
            "retailer_slug": j.retailer_slug,
            "status": j.status,
            "message": j.message,
            "offers_found": j.offers_found,
            "started_at": j.started_at,
            "finished_at": j.finished_at,
        }
        for j in jobs
    ]


@router.get("/stats")
async def stats(
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    retailers = (await db.execute(select(f.count(Retailer.id)))).scalar()
    brochures = (await db.execute(select(f.count(Brochure.id)))).scalar()
    offers = (await db.execute(select(f.count(Offer.id)))).scalar()
    pending = (await db.execute(
        select(f.count(Offer.id)).where(Offer.approval_status == "pending")
    )).scalar()
    approved = (await db.execute(
        select(f.count(Offer.id)).where(Offer.approval_status == "approved")
    )).scalar()
    return {
        "retailers": retailers,
        "brochures": brochures,
        "offers": offers,
        "pending": pending,
        "approved": approved,
    }


@router.post("/retailers")
async def create_retailer(
    name: str = Form(...),
    slug: str = Form(...),
    website: str | None = Form(None),
    description: str | None = Form(None),
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    retailer = Retailer(name=name, slug=slug, website=website, description=description)
    db.add(retailer)
    await db.commit()
    await db.refresh(retailer)
    return {"id": retailer.id, "name": retailer.name, "slug": retailer.slug}


@router.post("/branches")
async def create_branch(
    retailer_id: str = Form(...),
    name: str = Form(...),
    address: str = Form(...),
    latitude: float | None = Form(None),
    longitude: float | None = Form(None),
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    branch = Branch(
        retailer_id=retailer_id,
        name=name, address=address,
        latitude=latitude, longitude=longitude,
    )
    db.add(branch)
    await db.commit()
    await db.refresh(branch)
    return {"id": branch.id}