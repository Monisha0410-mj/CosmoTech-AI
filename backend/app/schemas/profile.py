from typing import Literal
from pydantic import BaseModel, Field


SkinType = Literal["oily", "dry", "combination", "normal", "sensitive"]


class ProfileCreate(BaseModel):
    user_id: str = Field(..., min_length=2, max_length=64)
    display_name: str = Field(..., min_length=1, max_length=100)
    country: str = Field(default="IN", max_length=10)
    currency: str = Field(default="INR", max_length=10)
    skin_type: SkinType
    skin_tone: str | None = None
    undertone: str | None = None
    ayurvedic_prakriti: str | None = None
    concerns: list[str] = Field(default_factory=list)
    ingredient_preferences: list[str] = Field(default_factory=list)
    ingredient_exclusions: list[str] = Field(default_factory=list)
    budget_max: float = Field(default=1000, gt=0)
    preferred_categories: list[str] = Field(default_factory=list)
    previously_used_products: list[str] = Field(default_factory=list)


class ProfileUpdate(BaseModel):
    display_name: str | None = None
    country: str | None = None
    currency: str | None = None
    skin_type: SkinType | None = None
    skin_tone: str | None = None
    undertone: str | None = None
    ayurvedic_prakriti: str | None = None
    concerns: list[str] | None = None
    ingredient_preferences: list[str] | None = None
    ingredient_exclusions: list[str] | None = None
    budget_max: float | None = Field(default=None, gt=0)
    preferred_categories: list[str] | None = None
    previously_used_products: list[str] | None = None
