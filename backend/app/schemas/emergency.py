from typing import Optional
from uuid import UUID

from pydantic import BaseModel


class EmergencyPlaceResponse(BaseModel):
    id: Optional[str] = None
    name: str
    address: str
    latitude: float
    longitude: float
    phone: Optional[str] = None
    rating: Optional[float] = None
    distance_km: Optional[float] = None
    opening_hours: Optional[str] = None


class EmergencyListResponse(BaseModel):
    places: list[EmergencyPlaceResponse]
    total: int
    search_center: dict[str, float]


class EmergencySearchRequest(BaseModel):
    latitude: float
    longitude: float
    radius: int = 2000
