
from fastapi import APIRouter

from app.api.routes import cards, sets, series

api_router = APIRouter()

api_router.include_router(
    cards.router,
    prefix="/cards",
    tags=["Cards"]
)

api_router.include_router(
    sets.router,
    prefix="/sets",
    tags=["Sets"]
)

api_router.include_router(
    series.router,
    prefix="/series",
    tags=["Series"]
)
