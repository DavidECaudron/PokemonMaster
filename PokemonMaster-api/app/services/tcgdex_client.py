from typing import Any

import httpx
from fastapi import HTTPException

from app.core.config import get_settings
from app.services.cache import MemoryTTLCache


class TCGdexClient:
    """Client HTTP centralisé pour communiquer avec TCGdex."""

    def __init__(self):
        self.settings = get_settings()
        self.cache = MemoryTTLCache(self.settings.cache_ttl_seconds)
        self.http: httpx.AsyncClient | None = None

    async def start(self):
        self.http = httpx.AsyncClient(
            base_url=self.settings.tcgdex_base_url.rstrip("/"),
            timeout=self.settings.tcgdex_timeout,
            headers={"Accept": "application/json"},
        )

    async def close(self):
        if self.http:
            await self.http.aclose()
            self.http = None

    def _url(self, path: str) -> str:
        language = self.settings.tcgdex_language
        return f"/{language}/{path.lstrip('/')}"

    async def _get(self, path: str) -> Any:
        if self.http is None:
            raise RuntimeError("Le client TCGdex n'a pas été initialisé.")

        cache_key = self._url(path)
        cached = self.cache.get(cache_key)
        if cached is not None:
            return cached

        try:
            response = await self.http.get(cache_key)
            if response.status_code == 404:
                return None
            response.raise_for_status()
            data = response.json()
        except httpx.TimeoutException as exc:
            raise HTTPException(
                status_code=504,
                detail="TCGdex ne répond pas dans le délai imparti.",
            ) from exc
        except httpx.HTTPStatusError as exc:
            raise HTTPException(
                status_code=502,
                detail=f"Erreur retournée par TCGdex ({exc.response.status_code}).",
            ) from exc
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=502,
                detail="Impossible de joindre TCGdex.",
            ) from exc

        self.cache.set(cache_key, data)
        return data

    async def get_cards(self) -> list[dict]:
        return await self._get("cards") or []

    async def get_card(self, card_id: str) -> dict | None:
        return await self._get(f"cards/{card_id}")

    async def get_sets(self) -> list[dict]:
        return await self._get("sets") or []

    async def get_set(self, set_id: str) -> dict | None:
        return await self._get(f"sets/{set_id}")
