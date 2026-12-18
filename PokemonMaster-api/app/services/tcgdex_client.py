
import httpx
from fastapi import HTTPException

from app.core.config import get_settings
from app.services.cache import MemoryTTLCache


class TCGdexClient:

    def __init__(self):
        self.settings = get_settings()
        self.cache = MemoryTTLCache(
            self.settings.cache_ttl_seconds
        )
        self.http = None

    async def start(self):
        self.http = httpx.AsyncClient(
            base_url=self.settings.tcgdex_base_url.rstrip("/"),
            timeout=self.settings.tcgdex_timeout
        )

    async def close(self):
        if self.http:
            await self.http.aclose()
            self.http = None

    def build_url(self, endpoint: str) -> str:
        return (
            f"/{self.settings.tcgdex_language}/"
            f"{endpoint.lstrip('/')}"
        )

    async def get(self, endpoint: str):
        if self.http is None:
            raise RuntimeError("Client TCGdex non initialisé")

        url = self.build_url(endpoint)

        cached = self.cache.get(url)
        if cached is not None:
            return cached

        try:
            response = await self.http.get(url)

            if response.status_code == 404:
                return None

            response.raise_for_status()
            data = response.json()

        except httpx.TimeoutException as exc:
            raise HTTPException(
                status_code=504,
                detail="Timeout TCGdex"
            ) from exc

        except httpx.HTTPStatusError as exc:
            raise HTTPException(
                status_code=502,
                detail="Erreur API TCGdex"
            ) from exc

        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=502,
                detail="TCGdex inaccessible"
            ) from exc

        self.cache.set(url, data)

        return data

    async def get_cards(self):
        return await self.get("cards") or []

    async def get_card(self, card_id: str):
        return await self.get(f"cards/{card_id}")

    async def get_sets(self):
        return await self.get("sets") or []

    async def get_set(self, set_id: str):
        return await self.get(f"sets/{set_id}")

    async def get_series(self):
        return await self.get("series") or []

    async def get_series_detail(self, series_id: str):
        return await self.get(f"series/{series_id}")

    async def get_rarities(self):
        return await self.get("rarities") or []

    async def get_types(self):
        return await self.get("types") or []
