from uuid import uuid4
from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, String, Uuid
from sqlalchemy.orm import relationship

from app.core.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Uuid, primary_key=True, default=uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    password_hash = Column(String, nullable=True)
    firebase_uid = Column(String, unique=True, nullable=True)
    avatar_url = Column(String, nullable=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    trips = relationship("Trip", back_populates="user", lazy="selectin")
    expenses = relationship("Expense", back_populates="user", lazy="selectin")
    buddy_matches_sent = relationship(
        "BuddyMatch",
        foreign_keys="BuddyMatch.user_id",
        back_populates="user",
        lazy="selectin",
    )
    buddy_matches_received = relationship(
        "BuddyMatch",
        foreign_keys="BuddyMatch.matched_user_id",
        back_populates="matched_user",
        lazy="selectin",
    )
    saved_itineraries = relationship("Itinerary", back_populates="user", lazy="selectin")
