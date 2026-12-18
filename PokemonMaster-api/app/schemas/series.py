
from pydantic import BaseModel, ConfigDict


class SeriesSummary(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str
    name: str


class SeriesDetail(SeriesSummary):
    sets: list[dict] | None = None
