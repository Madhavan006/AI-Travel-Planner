from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel


class PlaceCreate(BaseModel):
    name: str
    description: Optional[str] = None
    category: str
    subcategory: Optional[str] = None
    city: str
    country: str
    latitude: float
    longitude: float
    price_level: int = 1
    rating: Optional[float] = None
    is_hidden_gem: bool = False
    is_student_friendly: bool = False
    image_url: Optional[str] = None
    google_place_id: Optional[str] = None


class PlaceResponse(BaseModel):
    id: UUID
    name: str
    description: Optional[str] = None
    category: str
    subcategory: Optional[str] = None
    city: str
    country: str
    latitude: float
    longitude: float
    price_level: int
    rating: Optional[float] = None
    is_hidden_gem: bool
    is_student_friendly: bool
    image_url: Optional[str] = None
    google_place_id: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class PlaceList(BaseModel):
    places: list[PlaceResponse]
    total: int


class NearbySearchRequest(BaseModel):
    latitude: float
    longitude: float
    radius: int = 1000
    category: Optional[str] = None
    type: Optional[str] = None


class HiddenGemsRequest(BaseModel):
    city: Optional[str] = None
    category: Optional[str] = None
    student_friendly: bool = False


class PlaceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    price_level: Optional[int] = None
    rating: Optional[float] = None
    is_hidden_gem: Optional[bool] = None
    is_student_friendly: Optional[bool] = None
    image_url: Optional[str] = None
    google_place_id: Optional[str] = None
