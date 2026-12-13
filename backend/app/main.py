from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from app.database import Base, engine, SessionLocal
from app.config import settings
from app.models import User
from app.auth import hash_password
from app.routes import auth_routes


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with SessionLocal() as db:
        existing = await db.execute(
            select(User).where(User.email == settings.admin_email)
        )
        if not existing.scalar_one_or_none():
            db.add(User(
                email=settings.admin_email,
                hashed_password=hash_password(settings.admin_password),
                is_admin=True,
            ))
            await db.commit()
    yield


app = FastAPI(title="Fergana Market AI", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)


@app.get("/")
async def root():
    return {"app": "Fergana Market AI", "status": "running"}
