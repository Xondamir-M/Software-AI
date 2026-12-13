"""Seed initial retailers and DEMO offers. Run once: python seed.py"""
import asyncio
from datetime import date, timedelta
from sqlalchemy import select
from app.database import SessionLocal, Base, engine
from app.models import Retailer, Branch, Offer


async def main():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with SessionLocal() as db:
        existing = await db.execute(
            select(Retailer).where(Retailer.slug == "korzinka")
        )
        if existing.scalar_one_or_none():
            print("Already seeded.")
            return

        korzinka = Retailer(
            name="Korzinka", slug="korzinka",
            website="https://www.korzinka.uz/",
            collection_adapter="korzinka",
        )
        osiyo = Retailer(name="Osiyo Market", slug="osiyo-market")
        makro = Retailer(name="Makro", slug="makro")
        db.add_all([korzinka, osiyo, makro])
        await db.flush()

        db.add(Branch(
            retailer_id=korzinka.id,
            name="Korzinka (DEMO branch)",
            address="Fergana city (DEMO address — not real)",
            latitude=40.3833,
            longitude=71.7833,
        ))

        today = date.today()
        db.add_all([
            Offer(
                retailer_id=korzinka.id,
                product_name_original="DEMO — Sunflower oil 1L",
                product_name_normalized="Sunflower oil",
                brand="DEMO", category="Food",
                quantity=1, unit="litre",
                regular_price=18000, promotional_price=14500,
                discount_percentage=19.4,
                valid_from=today, valid_until=today + timedelta(days=7),
                confidence_score=1.0, approval_status="approved", is_demo=True,
                source_document="DEMO SEED — NOT REAL DATA",
            ),
            Offer(
                retailer_id=osiyo.id,
                product_name_original="DEMO — Rice 1kg",
                product_name_normalized="Rice",
                brand="DEMO", category="Food",
                quantity=1, unit="kg",
                regular_price=15000, promotional_price=12000,
                discount_percentage=20.0,
                valid_from=today, valid_until=today + timedelta(days=7),
                confidence_score=1.0, approval_status="approved", is_demo=True,
                source_document="DEMO SEED — NOT REAL DATA",
            ),
        ])
        await db.commit()
        print("Seeded DEMO data.")


if __name__ == "__main__":
    asyncio.run(main())
