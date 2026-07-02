from datetime import datetime
from typing import Any, Optional
from uuid import UUID

from pydantic import BaseModel


class PackingItem(BaseModel):
    name: str
    category: str
    quantity: int = 1
    is_checked: bool = False


class PackingListResponse(BaseModel):
    id: UUID
    trip_id: UUID
    user_id: UUID
    items: Any
    weather_based_suggestions: Optional[Any] = None
    created_at: datetime

    class Config:
        from_attributes = True


class PackingItemUpdate(BaseModel):
    item_name: str
    is_checked: bool
