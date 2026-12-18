from pydantic import BaseModel, ConfigDict


class TCGdexModel(BaseModel):
    model_config = ConfigDict(extra="ignore")


class SetSummary(TCGdexModel):
    id: str
    name: str
    logo: str | None = None
    symbol: str | None = None
    cardCount: dict | None = None


class Set(SetSummary):
    releaseDate: str | None = None
    serie: dict | None = None
    cards: list[dict] | None = None
