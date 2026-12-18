from pydantic import BaseModel, ConfigDict


class TCGdexModel(BaseModel):
    # Les réponses TCGdex peuvent évoluer : les champs non déclarés sont ignorés.
    model_config = ConfigDict(extra="ignore")


class CardSetRef(TCGdexModel):
    id: str | None = None
    name: str | None = None


class CardSummary(TCGdexModel):
    id: str
    name: str
    image: str | None = None
    localId: str | None = None
    rarity: str | None = None
    set: CardSetRef | None = None


class Card(CardSummary):
    category: str | None = None
    illustrator: str | None = None
    hp: str | int | None = None
    types: list[str] | None = None
    evolvesFrom: str | None = None
    description: str | None = None
    attacks: list[dict] | None = None
    abilities: list[dict] | None = None
    weaknesses: list[dict] | None = None
    resistances: list[dict] | None = None
    retreat: int | None = None
    variants: dict | None = None
