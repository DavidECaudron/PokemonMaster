from fastapi import APIRouter

from app.api.routes import cards, sets

api_router = APIRouter()
api_router.include_router(cards.router, prefix="/cards", tags=["cards"])
api_router.include_router(sets.router, prefix="/sets", tags=["sets"])
