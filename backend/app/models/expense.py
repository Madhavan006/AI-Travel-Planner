from uuid import uuid4
from datetime import datetime, timezone

from sqlalchemy import Column, Date, DateTime, Float, ForeignKey, String, Uuid
from sqlalchemy.orm import relationship

from app.core.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Uuid, primary_key=True, default=uuid4)
    trip_id = Column(Uuid, ForeignKey("trips.id"), nullable=False)
    user_id = Column(Uuid, ForeignKey("users.id"), nullable=False)
    category = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    description = Column(String, nullable=True)
    date = Column(Date, nullable=False)
    created_at = Column(DateTime, default=utcnow)

    trip = relationship("Trip", back_populates="expenses")
    user = relationship("User", back_populates="expenses")
