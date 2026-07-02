from uuid import uuid4
from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, Float, Integer, String, Text, Uuid

from app.core.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class Place(Base):
    __tablename__ = "places"

    id = Column(Uuid, primary_key=True, default=uuid4)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String, nullable=False)
    subcategory = Column(String, nullable=True)
    city = Column(String, nullable=False)
    country = Column(String, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    price_level = Column(Integer, default=1)
    rating = Column(Float, nullable=True)
    is_hidden_gem = Column(Boolean, default=False)
    is_student_friendly = Column(Boolean, default=False)
    image_url = Column(String, nullable=True)
    google_place_id = Column(String, unique=True, nullable=True)
    created_at = Column(DateTime, default=utcnow)
