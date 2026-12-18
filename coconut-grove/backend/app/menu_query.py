"""Bounded, composable public menu filters shared by API and repository."""
from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints, model_validator

from .content import ALLERGENS, DIETS


class MenuQuery(BaseModel):
    q: str = Field(default="", max_length=100)
    category: str | None = Field(default=None, max_length=100)
    limit: int = Field(default=24, ge=1, le=100)
    offset: int = Field(default=0, ge=0)
    dish_ids: list[Annotated[str, StringConstraints(max_length=200)]] | None = Field(default=None, max_length=100)
    dietary: list[str] = Field(default_factory=list, max_length=5)
    exclude_allergens: list[str] = Field(default_factory=list, max_length=9)
    include_unknown_allergens: bool = False
    price_min: int | None = Field(default=None, ge=0, le=1000000000)
    price_max: int | None = Field(default=None, ge=0, le=1000000000)
    spice_max: int | None = Field(default=None, ge=0, le=5)
    prep_max: int | None = Field(default=None, ge=0, le=1440)
    available_only: bool = False
    bestseller_only: bool = False

    @model_validator(mode="after")
    def validate_ranges_and_labels(self):
        if set(self.dietary) - set(DIETS) or set(self.exclude_allergens) - set(ALLERGENS):
            raise ValueError("Unsupported dietary label or allergen")
        if self.price_min is not None and self.price_max is not None and self.price_min > self.price_max:
            raise ValueError("Minimum price must not exceed maximum price")
        return self
