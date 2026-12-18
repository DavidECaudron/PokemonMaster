
from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import get_tcgdex_client
from app.services.tcgdex_client import TCGdexClient
from app.schemas.set import SetDetail, SetSummary

router = APIRouter()


@router.get("", response_model=list[SetSummary])
async def list_sets(
    client: TCGdexClient = Depends(get_tcgdex_client)
):
    return await client.get_sets()


@router.get("/{set_id}", response_model=SetDetail)
async def get_set(
    set_id: str,
    client: TCGdexClient = Depends(get_tcgdex_client)
):
    result = await client.get_set(set_id)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Extension introuvable"
        )

    return result
