from datetime import date, datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel


class ExpenseCreate(BaseModel):
    category: str
    amount: float
    description: Optional[str] = None
    date: date


class ExpenseUpdate(BaseModel):
    category: Optional[str] = None
    amount: Optional[float] = None
    description: Optional[str] = None
    date: Optional[date] = None


class ExpenseResponse(BaseModel):
    id: UUID
    trip_id: UUID
    user_id: UUID
    category: str
    amount: float
    description: Optional[str] = None
    date: date
    created_at: datetime

    class Config:
        from_attributes = True


class ExpenseSummary(BaseModel):
    total_spent: float
    planned_budget: Optional[float] = None
    remaining_budget: Optional[float] = None
    category_breakdown: dict[str, float]
    daily_average: float
    percentage_used: Optional[float] = None


class ExpenseCompareRequest(BaseModel):
    planned_budget: float
    category_budgets: Optional[dict[str, float]] = None
