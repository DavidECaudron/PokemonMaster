from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "PokéBooster API"
    tcgdex_base_url: str = "https://api.tcgdex.net/v2"
    tcgdex_language: str = "fr"
    tcgdex_timeout: float = 15.0
    cache_ttl_seconds: int = 300
    cors_origins: list[str] = ["http://localhost:4200"]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
