from typing import Literal
from pydantic import BaseModel, Field


VerificationStatus = Literal["Verified Ayurvedic", "Verification pending", "Not eligible"]


class ProductCreate(BaseModel):
    product_id: str = Field(..., min_length=2, max_length=64)
    name: str = Field(..., min_length=2, max_length=200)
    brand: str = Field(..., min_length=1, max_length=120)
    description: str = Field(..., min_length=5)
    category: str = Field(..., min_length=2, max_length=60)
    ingredient_ids: list[str] = Field(default_factory=list)
    ingredient_names: list[str] = Field(default_factory=list)
    size_value: float = Field(..., gt=0)
    size_unit: str = Field(default="ml", max_length=10)
    price: float = Field(..., gt=0)
    currency: str = Field(default="INR", max_length=10)
    rating: float = Field(default=0.0, ge=0, le=5)
    review_count: int = Field(default=0, ge=0)
    country: str = Field(default="IN", max_length=10)
    image_url: str = Field(default="")
    product_url: str = Field(default="")
    verification_status: VerificationStatus = "Verification pending"


class ProductUpdate(BaseModel):
    name: str | None = None
    brand: str | None = None
    description: str | None = None
    category: str | None = None
    ingredient_ids: list[str] | None = None
    ingredient_names: list[str] | None = None
    size_value: float | None = Field(default=None, gt=0)
    size_unit: str | None = None
    price: float | None = Field(default=None, gt=0)
    currency: str | None = None
    rating: float | None = Field(default=None, ge=0, le=5)
    review_count: int | None = Field(default=None, ge=0)
    country: str | None = None
    image_url: str | None = None
    product_url: str | None = None
    verification_status: VerificationStatus | None = None


class ProductCompareRequest(BaseModel):
    product_ids: list[str] = Field(..., min_length=2, max_length=3)
