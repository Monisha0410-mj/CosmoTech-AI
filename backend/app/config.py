from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from backend/.env."""

    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db_name: str = "cosmotech"
    app_env: str = "development"
    app_port: int = 8000
    admin_api_key: str = "change-me-in-env"
    gemini_api_key: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
