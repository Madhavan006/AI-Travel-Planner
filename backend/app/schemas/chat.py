from datetime import datetime
from typing import Any, Optional
from uuid import UUID

from pydantic import BaseModel


class ChatRequest(BaseModel):
    message: str
    context: Optional[dict[str, Any]] = None


class ChatResponse(BaseModel):
    response: str
    context: Optional[dict[str, Any]] = None


class ChatHistoryResponse(BaseModel):
    id: UUID
    user_id: UUID
    message: str
    response: str
    context: Optional[Any] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ChatHistoryList(BaseModel):
    history: list[ChatHistoryResponse]
    total: int
