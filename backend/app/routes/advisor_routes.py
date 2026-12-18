from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.advisor.advisor_service import chat_with_advisor

router = APIRouter(prefix="/api/advisor", tags=["AI Beauty Advisor"])


class AdvisorChatRequest(BaseModel):
    message: str = Field(..., min_length=2, max_length=1000)
    user_id: str | None = None


@router.post("/chat")
def advisor_chat(payload: AdvisorChatRequest) -> dict:
    return chat_with_advisor(message=payload.message, user_id=payload.user_id)
