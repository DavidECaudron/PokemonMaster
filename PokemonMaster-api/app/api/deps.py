from fastapi import Request

from app.services.tcgdex_client import TCGdexClient


def get_tcgdex_client(request: Request) -> TCGdexClient:
    return request.app.state.tcgdex
