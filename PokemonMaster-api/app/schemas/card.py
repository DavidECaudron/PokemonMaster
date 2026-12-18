
from pydantic import BaseModel, ConfigDict


class TCGdexSchema(BaseModel):
    model_config = ConfigDict(extra="ignore")


class CardSet(TCGdexSchema):
    id: str | None = None
    name: str | None = None


class CardSummary(TCGdexSchema):
    id: str
    name: str
    image: str | None = None
    localId: str | None = None
    rarity: str | None = None
    set: CardSet | None = None


class CardDetail(CardSummary):
    category: str | None = None
    illustrator: str | None = None
    hp: str | int | None = None
    types: list[str] | None = None
    attacks: list[dict] | None = None
    abilities: list[dict] | None = None
    weaknesses: list[dict] | None = None
    resistances: list[dict] | None = None
    retreat: int | None = None
    variants: dict | None = None
