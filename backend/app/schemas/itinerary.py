from datetime import date, datetime
from typing import Any, Optional
from uuid import UUID

from pydantic import BaseModel


class ActivitySchema(BaseModel):
    time: str
    activity: str
    location: str
    description: Optional[str] = None
    estimated_cost: Optional[float] = None
    category: Optional[str] = None


class DayItinerary(BaseModel):
    day_number: int
    date: date
    activities: list[ActivitySchema]
    estimated_cost: Optional[float] = None
    transport_mode: Optional[str] = None
    weather_notes: Optional[str] = None


class ItineraryGenerateRequest(BaseModel):
    destination: str
    start_date: date
    end_date: date
    interests: Optional[list[str]] = None
    travel_style: Optional[str] = "comfort"
    budget: Optional[float] = None


class ItineraryResponse(BaseModel):
    id: UUID
    trip_id: UUID
    day_number: int
    date: date
    activities: Optional[Any] = None
    estimated_cost: Optional[float] = None
    transport_mode: Optional[str] = None
    weather_notes: Optional[str] = None
    is_saved: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


class ItineraryListResponse(BaseModel):
    itinerary: list[ItineraryResponse]
    total_days: int
    total_estimated_cost: float


class ItineraryUpdateRequest(BaseModel):
    day_number: Optional[int] = None
    activities: Optional[list[ActivitySchema]] = None
    estimated_cost: Optional[float] = None
    transport_mode: Optional[str] = None
    weather_notes: Optional[str] = None
