from typing import Any, Optional

from pydantic import BaseModel


class BudgetOverview(BaseModel):
    total_budget: float
    total_spent: float
    remaining: float
    percentage_used: float
    category_breakdown: dict[str, float]


class UpcomingTrip(BaseModel):
    id: str
    destination: str
    start_date: str
    end_date: str
    budget: Optional[float] = None
    status: str
    days_until: Optional[int] = None


class ExpenseAnalytics(BaseModel):
    total_expenses: float
    average_daily: float
    highest_category: str
    category_comparison: dict[str, Any]
    monthly_trend: Optional[list[dict]] = None


class Recommendation(BaseModel):
    type: str
    title: str
    description: str
    priority: str = "medium"


class DashboardResponse(BaseModel):
    upcoming_trips: list[UpcomingTrip]
    budget_overview: Optional[BudgetOverview] = None
    expense_analytics: Optional[ExpenseAnalytics] = None
    recommendations: list[Recommendation]
    total_trips: int
    total_countries: int
