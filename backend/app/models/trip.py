from uuid import uuid4
from datetime import datetime, timezone

from sqlalchemy import Column, Date, DateTime, Float, ForeignKey, JSON, String, Uuid
from sqlalchemy.orm import relationship

from app.core.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class Trip(Base):
    __tablename__ = "trips"

    id = Column(Uuid, primary_key=True, default=uuid4)
    user_id = Column(Uuid, ForeignKey("users.id"), nullable=False)
    destination = Column(String, nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    budget = Column(Float, nullable=True)
    interests = Column(JSON, nullable=True)
    travel_style = Column(String, default="comfort")
    status = Column(String, default="planned")
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    user = relationship("User", back_populates="trips")
    itineraries = relationship("Itinerary", back_populates="trip", lazy="selectin")
    expenses = relationship("Expense", back_populates="trip", lazy="selectin")
    weather_data = relationship("WeatherDatum", back_populates="trip", lazy="selectin", uselist=False)
