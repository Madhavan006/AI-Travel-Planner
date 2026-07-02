from datetime import date, datetime
from typing import Any, Optional

from pydantic import BaseModel


class WeatherResponse(BaseModel):
    date: date
    temperature_high: float
    temperature_low: float
    condition: str
    humidity: Optional[float] = None
    wind_speed: Optional[float] = None
    precipitation_chance: Optional[float] = None
    icon: Optional[str] = None


class ForecastResponse(BaseModel):
    location: str
    forecast: list[WeatherResponse]
    alerts: Optional[list[dict]] = None
    generated_at: datetime


class WeatherAdjustRequest(BaseModel):
    trip_id: str
    forecast: list[WeatherResponse]
