from datetime import date, datetime
from typing import Any, Optional
from uuid import UUID

from pydantic import BaseModel


class TripCreate(BaseModel):
    destination: str
    start_date: date
    end_date: date
    budget: Optional[float] = None
    interests: Optional[list[str]] = None
    travel_style: Optional[str] = "comfort"

    class Config:
        json_schema_extra = {
            "example": {
                "destination": "Paris, France",
                "start_date": "2026-08-15",
                "end_date": "2026-08-22",
                "budget": 2500,
                "interests": ["Culture", "Food"],
                "travel_style": "comfort",
            }
        }


class TripUpdate(BaseModel):
    destination: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    budget: Optional[float] = None
    interests: Optional[list[str]] = None
    travel_style: Optional[str] = None
    status: Optional[str] = None


class TripResponse(BaseModel):
    id: UUID
    user_id: UUID
    destination: str
    start_date: date
    end_date: date
    budget: Optional[float] = None
    interests: Optional[Any] = None
    travel_style: str
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class TripListResponse(BaseModel):
    trips: list[TripResponse]
    total: int
