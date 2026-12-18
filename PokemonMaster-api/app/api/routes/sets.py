from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import get_tcgdex_client
from app.schemas.set import Set, SetSummary
from app.services.tcgdex_client import TCGdexClient

router = APIRouter()


@router.get("", response_model=list[SetSummary])
async def list_sets(
    client: TCGdexClient = Depends(get_tcgdex_client),
):
    """Retourne la liste des extensions."""
    return await client.get_sets()


@router.get("/{set_id}", response_model=Set)
async def get_set(
    set_id: str,
    client: TCGdexClient = Depends(get_tcgdex_client),
):
    """Retourne le détail d'une extension."""
    data = await client.get_set(set_id)
    if data is None:
        raise HTTPException(status_code=404, detail="Extension introuvable")
    return data
