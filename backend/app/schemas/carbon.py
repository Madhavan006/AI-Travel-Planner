from datetime import datetime
from typing import Any, Optional
from uuid import UUID

from pydantic import BaseModel


class CarbonFootprintResponse(BaseModel):
    id: UUID
    trip_id: UUID
    user_id: UUID
    total_emissions: float
    transport_emissions: float
    accommodation_emissions: float
    activities_emissions: float
    eco_friendly_alternatives: Optional[Any] = None
    created_at: datetime

    class Config:
        from_attributes = True


class EcoAlternativesResponse(BaseModel):
    current_total: float
    eco_total: float
    reduction_percentage: float
    alternatives: list[dict]
    suggestions: list[str]


class CarbonCalculationRequest(BaseModel):
    transport_mode: str
    transport_distance_km: float
    accommodation_type: str
    accommodation_nights: int
    activities: Optional[list[str]] = None
