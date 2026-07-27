from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    groq_api_key: str
    database_url: str = "sqlite+aiosqlite:///./rubrics_expert.db"
    redis_url: Optional[str] = None
    log_level: str = "INFO"
    max_retries: int = 3
    model_name: str = "llama-3.3-70b-versatile"
    json_model: str = "llama-3.1-8b-instant"
    max_tokens: int = 4096
    temperature: float = 0.1

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
