from urllib.parse import urlsplit

from pydantic import BaseModel, ConfigDict, Field, field_validator

from .content import DishContent


class SettingsWrite(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    name: str = Field(min_length=1, max_length=160)
    logo_url: str = Field(default="", max_length=500)
    hours: str = Field(default="", max_length=1000)
    currency: str = Field(default="PKR", pattern=r"^[A-Z]{3}$")

    @field_validator("logo_url")
    @classmethod
    def safe_url(cls, value):
        if not value or (value.startswith("/") and not value.startswith("//")):
            return value
        parts = urlsplit(value)
        if parts.scheme != "https" or not parts.hostname or parts.username or parts.password:
            raise ValueError("Use a relative media path or HTTPS URL")
        return value


class CategoryWrite(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    name: str = Field(min_length=1, max_length=80)
    position: int = Field(default=0, ge=0, le=100000)


class PortionWrite(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    label: str = Field(min_length=1, max_length=80)
    quantity: str = Field(default="", max_length=240)
    price_minor: int | None = Field(default=None, ge=0, le=1000000000, strict=True)


class DishWrite(DishContent):
    name: str = Field(min_length=1, max_length=160)
    category_id: str = Field(min_length=1, max_length=100)
    description: str = Field(default="", max_length=6000)
    image_url: str = Field(default="", max_length=500)
    ingredients: list[str] = Field(default_factory=list, max_length=120)
    preparation_min: int | None = Field(default=None, ge=0, le=1440)
    preparation_max: int | None = Field(default=None, ge=0, le=1440)
    spice_level: int | None = Field(default=None, ge=0, le=5)
    position: int = Field(default=0, ge=0, le=100000)
    portions: list[PortionWrite] = Field(default_factory=list, max_length=10)

    @field_validator("image_url")
    @classmethod
    def safe_image(cls, value):
        return SettingsWrite.safe_url(value)

    @field_validator("ingredients")
    @classmethod
    def bounded_ingredients(cls, value):
        if any(not item.strip() or len(item) > 240 for item in value):
            raise ValueError("Ingredients must be nonempty and at most 240 characters")
        return [item.strip() for item in value]


class AvailabilityWrite(BaseModel):
    model_config = ConfigDict(extra="forbid")
    available: bool = Field(strict=True)
