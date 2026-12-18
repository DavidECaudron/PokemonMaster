from fastapi import APIRouter, Depends, HTTPException, Query

from app.api.deps import get_tcgdex_client
from app.schemas.card import Card, CardSummary
from app.services.tcgdex_client import TCGdexClient

router = APIRouter()


@router.get("", response_model=list[CardSummary])
async def list_cards(
    q: str | None = Query(default=None, description="Recherche par nom"),
    set_id: str | None = Query(default=None, description="Identifiant d'extension"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=200),
    client: TCGdexClient = Depends(get_tcgdex_client),
):
    """Liste les cartes, avec recherche et pagination côté backend."""
    cards = await client.get_cards()

    if q:
        needle = q.casefold()
        cards = [c for c in cards if needle in str(c.get("name", "")).casefold()]

    if set_id:
        cards = [
            c for c in cards
            if (c.get("set") or {}).get("id") == set_id
        ]

    start = (page - 1) * page_size
    return cards[start : start + page_size]


@router.get("/{card_id}", response_model=Card)
async def get_card(
    card_id: str,
    client: TCGdexClient = Depends(get_tcgdex_client),
):
    """Retourne la fiche détaillée d'une carte."""
    data = await client.get_card(card_id)
    if data is None:
        raise HTTPException(status_code=404, detail="Carte introuvable")
    return data
