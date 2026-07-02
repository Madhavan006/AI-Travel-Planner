from uuid import uuid4
from datetime import datetime, timezone

from sqlalchemy import Column, Date, DateTime, Float, ForeignKey, JSON, String, Uuid
from sqlalchemy.orm import relationship

from app.core.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class WeatherDatum(Base):
    __tablename__ = "weather_data"

    id = Column(Uuid, primary_key=True, default=uuid4)
    trip_id = Column(Uuid, ForeignKey("trips.id"), nullable=False)
    date = Column(Date, nullable=False)
    temperature_high = Column(Float, nullable=True)
    temperature_low = Column(Float, nullable=True)
    condition = Column(String, nullable=True)
    humidity = Column(Float, nullable=True)
    wind_speed = Column(Float, nullable=True)
    precipitation_chance = Column(Float, nullable=True)
    alerts = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=utcnow)

    trip = relationship("Trip", back_populates="weather_data")
