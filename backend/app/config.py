from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    secret_key: str = "change-me"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7   # 7 days
    database_url: str = "sqlite+aiosqlite:///./fergana.db"
    openai_api_key: str = ""
    upload_dir: str = "uploads"
    admin_email: str = "admin@fergana.uz"
    admin_password: str = "admin123"

    class Config:
        env_file = ".env"


settings = Settings()