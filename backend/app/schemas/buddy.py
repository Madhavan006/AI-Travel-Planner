from datetime import date, datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel


class BuddyRequest(BaseModel):
    matched_user_id: UUID
    trip_id: Optional[UUID] = None
    message: Optional[str] = None


class BuddyMatchResponse(BaseModel):
    id: UUID
    user_id: UUID
    matched_user_id: UUID
    trip_id: Optional[UUID] = None
    status: str
    match_score: Optional[float] = None
    created_at: datetime
    matched_user_name: Optional[str] = None
    matched_user_avatar: Optional[str] = None
    matched_user_email: Optional[str] = None

    class Config:
        from_attributes = True


class BuddyMatchList(BaseModel):
    matches: list[BuddyMatchResponse]
    pending_count: int
    total: int


class BuddyRespondRequest(BaseModel):
    status: str  # accepted or rejected


class BuddyFindRequest(BaseModel):
    destination: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    interests: Optional[list[str]] = None
