
from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import get_tcgdex_client
from app.services.tcgdex_client import TCGdexClient
from app.schemas.series import SeriesDetail, SeriesSummary

router = APIRouter()


@router.get("", response_model=list[SeriesSummary])
async def list_series(
    client: TCGdexClient = Depends(get_tcgdex_client)
):
    return await client.get_series()


@router.get("/{series_id}", response_model=SeriesDetail)
async def get_series(
    series_id: str,
    client: TCGdexClient = Depends(get_tcgdex_client)
):
    result = await client.get_series_detail(series_id)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Série introuvable"
        )

    return result
