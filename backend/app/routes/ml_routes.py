from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.ml.recommender import recommend_products
from app.ml.sentiment import analyze_reviews

router = APIRouter(prefix="/api", tags=["Machine Learning"])


class RecommendationRequest(BaseModel):
    user_id: str | None = None
    skin_type: str | None = None
    concerns: list[str] | None = None
    ingredient_preferences: list[str] | None = None
    ingredient_exclusions: list[str] | None = None
    preferred_categories: list[str] | None = None
    budget_max: float | None = Field(default=None, gt=0)
    country: str | None = None
    top_k: int = Field(default=5, ge=1, le=10)


class SentimentRequest(BaseModel):
    reviews: list[str] = Field(..., min_length=1)


@router.post("/recommendations")
def get_recommendations(payload: RecommendationRequest) -> dict:
    return recommend_products(**payload.model_dump())


@router.post("/sentiment/analyze")
def analyze_sentiment(payload: SentimentRequest) -> dict:
    return analyze_reviews(payload.reviews)
