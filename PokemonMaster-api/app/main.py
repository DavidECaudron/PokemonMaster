from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import get_settings
from app.services.tcgdex_client import TCGdexClient


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Un seul client HTTP partagé pendant la durée de vie de l'application.
    app.state.tcgdex = TCGdexClient()
    await app.state.tcgdex.start()
    yield
    await app.state.tcgdex.close()


settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Backend FastAPI pour le simulateur d'ouverture de cartes Pokémon.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")
