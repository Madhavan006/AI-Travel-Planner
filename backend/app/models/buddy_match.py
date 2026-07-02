from uuid import uuid4
from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Float, ForeignKey, String, Uuid
from sqlalchemy.orm import relationship

from app.core.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class BuddyMatch(Base):
    __tablename__ = "buddy_matches"

    id = Column(Uuid, primary_key=True, default=uuid4)
    user_id = Column(Uuid, ForeignKey("users.id"), nullable=False)
    matched_user_id = Column(Uuid, ForeignKey("users.id"), nullable=False)
    trip_id = Column(Uuid, ForeignKey("trips.id"), nullable=True)
    status = Column(String, default="pending")
    match_score = Column(Float, nullable=True)
    created_at = Column(DateTime, default=utcnow)

    user = relationship("User", foreign_keys=[user_id], back_populates="buddy_matches_sent")
    matched_user = relationship("User", foreign_keys=[matched_user_id], back_populates="buddy_matches_received")
