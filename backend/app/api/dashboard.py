from datetime import date
from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.expense import Expense
from app.models.trip import Trip
from app.schemas.dashboard import (
    BudgetOverview,
    DashboardResponse,
    ExpenseAnalytics,
    Recommendation,
    UpcomingTrip,
)
from app.services.ai_service import assistant
from app.services.budget_service import calculate_optimal_budget

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("", response_model=DashboardResponse)
async def get_dashboard(
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = UUID(token_data.user_id)

    trips_result = await db.execute(
        select(Trip)
        .where(Trip.user_id == user_id)
        .order_by(Trip.created_at.desc())
    )
    trips = trips_result.scalars().all()

    upcoming = []
    total_budget = 0
    total_spent = 0
    countries = set()

    for trip in trips:
        countries.add(trip.destination)
        if trip.status == "planned" and trip.start_date >= date.today():
            days_until = (trip.start_date - date.today()).days
            upcoming.append(
                UpcomingTrip(
                    id=str(trip.id),
                    destination=trip.destination,
                    start_date=str(trip.start_date),
                    end_date=str(trip.end_date),
                    budget=trip.budget,
                    status=trip.status,
                    days_until=days_until,
                )
            )

        if trip.budget:
            total_budget += trip.budget

        expense_result = await db.execute(
            select(func.sum(Expense.amount)).where(Expense.trip_id == trip.id)
        )
        trip_spent = expense_result.scalar() or 0
        total_spent += trip_spent

    budget_overview = BudgetOverview(
        total_budget=total_budget,
        total_spent=round(total_spent, 2),
        remaining=round(total_budget - total_spent, 2),
        percentage_used=round((total_spent / total_budget * 100), 2) if total_budget > 0 else 0,
        category_breakdown={},
    )

    expense_result = await db.execute(
        select(Expense).where(Expense.user_id == user_id)
    )
    all_expenses = expense_result.scalars().all()
    category_totals: dict[str, float] = {}
    for e in all_expenses:
        category_totals[e.category] = category_totals.get(e.category, 0) + e.amount

    highest_category = max(category_totals, key=category_totals.get) if category_totals else "none"
    total_expense_amount = sum(category_totals.values())
    num_days = max(
        ((t.end_date - t.start_date).days + 1 for t in trips if t.start_date and t.end_date),
        default=1,
    )

    expense_analytics = ExpenseAnalytics(
        total_expenses=round(total_expense_amount, 2),
        average_daily=round(total_expense_amount / num_days, 2),
        highest_category=highest_category,
        category_comparison={k: round(v, 2) for k, v in category_totals.items()},
    )

    user_data = {
        "total_trips": len(trips),
        "total_countries": len(countries),
        "total_budget": total_budget,
        "total_spent": total_spent,
        "interests": list(
            set(
                i
                for t in trips
                if t.interests
                for i in (t.interests if isinstance(t.interests, list) else [])
            )
        ),
        "travel_styles": list(set(t.travel_style for t in trips if t.travel_style)),
    }

    recommendations = []

    if not trips:
        recommendations.append(
            Recommendation(
                type="destination",
                title="Plan Your First Trip",
                description="You haven't planned any trips yet. Start by creating a new trip!",
                priority="high",
            )
        )
    elif total_budget > 0 and total_spent > total_budget * 0.8:
        recommendations.append(
            Recommendation(
                type="budget",
                title="Budget Alert",
                description=f"You've used {budget_overview.percentage_used}% of your total budget. Consider reviewing your expenses.",
                priority="high",
            )
        )

    recommendations.append(
        Recommendation(
            type="discovery",
            title="Explore Hidden Gems",
            description="Check out the hidden gems feature to discover unique local attractions.",
            priority="medium",
        )
    )

    return DashboardResponse(
        upcoming_trips=upcoming[:5],
        budget_overview=budget_overview,
        expense_analytics=expense_analytics,
        recommendations=recommendations,
        total_trips=len(trips),
        total_countries=len(countries),
    )


@router.get("/budget", response_model=BudgetOverview)
async def get_budget_overview(
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = UUID(token_data.user_id)
    trips_result = await db.execute(
        select(Trip).where(Trip.user_id == user_id)
    )
    trips = trips_result.scalars().all()
    total_budget = sum(t.budget or 0 for t in trips)

    expense_result = await db.execute(
        select(Expense).where(Expense.user_id == user_id)
    )
    expenses = expense_result.scalars().all()
    total_spent = sum(e.amount for e in expenses)

    category_breakdown: dict[str, float] = {}
    for e in expenses:
        category_breakdown[e.category] = category_breakdown.get(e.category, 0) + e.amount

    return BudgetOverview(
        total_budget=total_budget,
        total_spent=round(total_spent, 2),
        remaining=round(total_budget - total_spent, 2),
        percentage_used=round((total_spent / total_budget * 100), 2) if total_budget > 0 else 0,
        category_breakdown={k: round(v, 2) for k, v in category_breakdown.items()},
    )


@router.get("/analytics", response_model=ExpenseAnalytics)
async def get_expense_analytics(
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = UUID(token_data.user_id)
    expense_result = await db.execute(
        select(Expense).where(Expense.user_id == user_id)
    )
    expenses = expense_result.scalars().all()

    category_totals: dict[str, float] = {}
    for e in expenses:
        category_totals[e.category] = category_totals.get(e.category, 0) + e.amount

    highest_category = max(category_totals, key=category_totals.get) if category_totals else "none"
    total = sum(category_totals.values())

    trips_result = await db.execute(
        select(Trip).where(Trip.user_id == user_id)
    )
    trips = trips_result.scalars().all()
    total_days = max(
        sum((t.end_date - t.start_date).days + 1 for t in trips if t.start_date and t.end_date),
        1,
    )

    return ExpenseAnalytics(
        total_expenses=round(total, 2),
        average_daily=round(total / total_days, 2),
        highest_category=highest_category,
        category_comparison={k: round(v, 2) for k, v in category_totals.items()},
    )


@router.get("/recommendations", response_model=list[Recommendation])
async def get_recommendations(
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = UUID(token_data.user_id)
    trips_result = await db.execute(
        select(Trip).where(Trip.user_id == user_id).order_by(Trip.created_at.desc())
    )
    trips = trips_result.scalars().all()

    if not trips:
        return [
            Recommendation(
                type="destination",
                title="Plan Your First Trip",
                description="Create a trip to receive personalized recommendations.",
                priority="high",
            )
        ]

    latest = trips[0]
    duration_days = 1
    if latest.start_date and latest.end_date:
        duration_days = max(1, (latest.end_date - latest.start_date).days + 1)

    interests = latest.interests if isinstance(latest.interests, list) else []

    user_data = {
        "trip": {
            "destination": latest.destination,
            "budget": latest.budget or 0,
            "duration_days": duration_days,
            "interests": interests,
            "travel_style": latest.travel_style or "Comfort",
        }
    }

    try:
        ai_recs = assistant.generate_recommendations(user_data)
        return [Recommendation(**r) for r in ai_recs if isinstance(r, dict)]
    except Exception:
        return [
            Recommendation(
                type="discovery",
                title="Unable to generate recommendations",
                description="Unable to generate recommendations at the moment. Please try again later.",
                priority="medium",
            )
        ]
