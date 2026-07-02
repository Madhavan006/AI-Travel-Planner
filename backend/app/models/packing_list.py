from uuid import uuid4
from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, JSON, Uuid

from app.core.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class PackingList(Base):
    __tablename__ = "packing_lists"

    id = Column(Uuid, primary_key=True, default=uuid4)
    trip_id = Column(Uuid, ForeignKey("trips.id"), nullable=False)
    user_id = Column(Uuid, ForeignKey("users.id"), nullable=False)
    items = Column(JSON, nullable=False)
    weather_based_suggestions = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=utcnow)
