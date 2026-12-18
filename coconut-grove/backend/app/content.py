"""Restaurant content contract. Unknown never implies an allergen-free claim."""
from typing import Literal

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, model_validator

ALLERGENS = ("milk", "eggs", "fish", "shellfish", "tree_nuts", "peanuts", "wheat", "soy", "sesame")
AllergenState = Literal["contains", "may_contain", "unknown"]
DIETS = ("vegetarian", "vegan", "halal", "gluten_free", "dairy_free")


class Nutrition(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    serving: str = Field(min_length=1, max_length=240)
    calories: float = Field(ge=0, le=100000)
    protein_g: float = Field(ge=0, le=10000)
    carbs_g: float = Field(ge=0, le=10000)
    fat_g: float = Field(ge=0, le=10000)


class DishContent(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    available: bool | None = None
    photo_alt: str = Field(default="", max_length=500)
    allergen_states: dict[str, AllergenState] = Field(default_factory=dict)
    cross_contact_note: str = Field(default="", max_length=2000)
    dietary_labels: list[str] = Field(default_factory=list)
    preparation_scope: str | None = Field(default=None, max_length=300)
    preparation_updated_at: AwareDatetime | None = None
    content_approved_by: str | None = Field(default=None, max_length=160)
    bestseller: bool = False
    chef_special: bool = False
    nutrition: Nutrition | None = None

    @model_validator(mode="after")
    def configured_values(self):
        if set(self.allergen_states) - set(ALLERGENS):
            raise ValueError("Unconfigured allergen key")
        if set(self.dietary_labels) - set(DIETS):
            raise ValueError("Unconfigured dietary label")
        if len(self.dietary_labels) != len(set(self.dietary_labels)):
            raise ValueError("Dietary labels must be unique")
        return self


def publication_errors(dish) -> list[str]:
    """Shared by the upcoming staff write routes; never called to rewrite imports."""
    errors = []
    for field in ("name", "description", "image_url", "photo_alt"):
        if not getattr(dish, field, "").strip():
            errors.append(f"{field} is required")
    if not dish.ingredients or any(not ingredient.strip() for ingredient in dish.ingredients):
        errors.append("Complete ingredients are required")
    try:
        content = DishContent(**{field: getattr(dish, field) for field in DishContent.model_fields})
    except ValueError:
        errors.append("Invalid dish content")
        return errors
    if set(content.allergen_states) != set(ALLERGENS):
        errors.append("Every configured allergen needs an explicit status")
    if content.available is None:
        errors.append("Availability must be explicitly confirmed")
    if dish.preparation_min is None or dish.preparation_max is None or not (0 <= dish.preparation_min <= dish.preparation_max):
        errors.append("Valid preparation range is required")
    if not content.preparation_scope or not content.preparation_updated_at:
        errors.append("Preparation scope and update time are required")
    if dish.spice_level is None or not 0 <= dish.spice_level <= 5:
        errors.append("Spice level must be explicit from 0 to 5")
    if not dish.portions or any(portion.price_minor is None or portion.price_minor < 0 or not portion.quantity.strip() for portion in dish.portions):
        errors.append("Every portion needs a quantity and valid price")
    if not content.content_approved_by:
        errors.append("Restaurant content approval is required")
    return errors


def publish_dish(dish) -> None:
    errors = publication_errors(dish)
    if errors:
        raise ValueError("; ".join(errors))
    dish.published = True
