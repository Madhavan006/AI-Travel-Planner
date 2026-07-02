from uuid import uuid4
from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, Date, DateTime, Float, ForeignKey, Integer, JSON, String, Uuid
from sqlalchemy.orm import relationship

from app.core.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class Itinerary(Base):
    __tablename__ = "itineraries"

    id = Column(Uuid, primary_key=True, default=uuid4)
    trip_id = Column(Uuid, ForeignKey("trips.id"), nullable=False)
    user_id = Column(Uuid, ForeignKey("users.id"), nullable=True)
    day_number = Column(Integer, nullable=False)
    date = Column(Date, nullable=False)
    activities = Column(JSON, nullable=True)
    estimated_cost = Column(Float, nullable=True)
    transport_mode = Column(String, nullable=True)
    weather_notes = Column(String, nullable=True)
    is_saved = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utcnow)

    trip = relationship("Trip", back_populates="itineraries")
    user = relationship("User", back_populates="saved_itineraries")
