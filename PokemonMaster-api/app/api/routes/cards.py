
from fastapi import APIRouter, Depends, HTTPException, Query

from app.api.deps import get_tcgdex_client
from app.services.tcgdex_client import TCGdexClient
from app.schemas.card import CardDetail, CardSummary

router = APIRouter()


@router.get("", response_model=list[CardSummary])
async def list_cards(
    q: str | None = None,
    set_id: str | None = None,
    rarity: str | None = None,
    type: str | None = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    client: TCGdexClient = Depends(get_tcgdex_client)
):
    cards = await client.get_cards()

    if q:
        cards = [
            c for c in cards
            if q.casefold() in c.get("name", "").casefold()
        ]

    if set_id:
        cards = [
            c for c in cards
            if (c.get("set") or {}).get("id") == set_id
        ]

    if rarity:
        cards = [
            c for c in cards
            if c.get("rarity") == rarity
        ]

    if type:
        # Les types sont disponibles dans le détail des cartes.
        # On ne suppose pas qu'ils sont présents dans la liste légère.
        details = await _get_card_details(client, cards)
        cards = [
            c for c in details
            if type.casefold() in [
                t.casefold() for t in (c.get("types") or [])
            ]
        ]

    total = len(cards)
    start = (page - 1) * page_size

    return cards[start:start + page_size]


async def _get_card_details(client, cards):
    import asyncio

    async def fetch(card):
        return await client.get_card(card["id"])

    results = await asyncio.gather(
        *(fetch(card) for card in cards)
    )
    return [card for card in results if card]


@router.get("/{card_id}", response_model=CardDetail)
async def get_card(
    card_id: str,
    client: TCGdexClient = Depends(get_tcgdex_client)
):
    card = await client.get_card(card_id)

    if card is None:
        raise HTTPException(
            status_code=404,
            detail="Carte introuvable"
        )

    return card
