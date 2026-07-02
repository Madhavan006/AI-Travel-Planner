from uuid import uuid4
from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Float, ForeignKey, JSON, Uuid
from sqlalchemy.orm import relationship

from app.core.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class CarbonFootprint(Base):
    __tablename__ = "carbon_footprints"

    id = Column(Uuid, primary_key=True, default=uuid4)
    trip_id = Column(Uuid, ForeignKey("trips.id"), nullable=False)
    user_id = Column(Uuid, ForeignKey("users.id"), nullable=False)
    total_emissions = Column(Float, nullable=False)
    transport_emissions = Column(Float, nullable=False)
    accommodation_emissions = Column(Float, nullable=False)
    activities_emissions = Column(Float, nullable=False)
    eco_friendly_alternatives = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=utcnow)
