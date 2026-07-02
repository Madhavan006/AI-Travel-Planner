from typing import Optional

from pydantic import BaseModel


class RouteOptimizeRequest(BaseModel):
    origin_lat: float
    origin_lng: float
    destination_lat: float
    destination_lng: float
    waypoints: Optional[list[dict[str, float]]] = None
    mode: str = "driving"


class RouteResponse(BaseModel):
    polyline: Optional[str] = None
    distance_km: float
    duration_minutes: float
    steps: list[dict]
    waypoint_order: Optional[list[int]] = None


class RouteDirectionsRequest(BaseModel):
    origin_lat: float
    origin_lng: float
    destination_lat: float
    destination_lng: float
    mode: str = "driving"
    alternatives: bool = False


class RouteAlternativesRequest(BaseModel):
    origin_lat: float
    origin_lng: float
    destination_lat: float
    destination_lng: float
    mode: str = "driving"
