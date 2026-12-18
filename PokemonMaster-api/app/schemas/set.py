
from pydantic import BaseModel, ConfigDict


class TCGdexSchema(BaseModel):
    model_config = ConfigDict(extra="ignore")


class SetSummary(TCGdexSchema):
    id: str
    name: str
    logo: str | None = None
    symbol: str | None = None
    cardCount: dict | None = None


class SetDetail(SetSummary):
    releaseDate: str | None = None
    serie: dict | None = None
    cards: list[dict] | None = None
