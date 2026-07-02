from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.expense import Expense
from app.models.trip import Trip
from app.schemas.expense import (
    ExpenseCompareRequest,
    ExpenseCreate,
    ExpenseResponse,
    ExpenseSummary,
    ExpenseUpdate,
)
from app.services.budget_service import compare_actual_vs_planned

router = APIRouter(prefix="/api", tags=["Expenses"])


@router.get("/trips/{trip_id}/expenses", response_model=list[ExpenseResponse])
async def list_expenses(
    trip_id: UUID,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Expense)
        .where(Expense.trip_id == trip_id)
        .order_by(Expense.date.desc())
    )
    expenses = result.scalars().all()
    return [ExpenseResponse.model_validate(e) for e in expenses]


@router.post("/trips/{trip_id}/expenses", response_model=ExpenseResponse, status_code=201)
async def add_expense(
    trip_id: UUID,
    data: ExpenseCreate,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = UUID(token_data.user_id)
    expense = Expense(
        trip_id=trip_id,
        user_id=user_id,
        category=data.category,
        amount=data.amount,
        description=data.description,
        date=data.date,
    )
    db.add(expense)
    await db.flush()
    return ExpenseResponse.model_validate(expense)


@router.put("/expenses/{expense_id}", response_model=ExpenseResponse)
async def update_expense(
    expense_id: UUID,
    data: ExpenseUpdate,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Expense).where(Expense.id == expense_id)
    )
    expense = result.scalar_one_or_none()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(expense, key, value)
    await db.flush()
    return ExpenseResponse.model_validate(expense)


@router.delete("/expenses/{expense_id}", status_code=204)
async def delete_expense(
    expense_id: UUID,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Expense).where(Expense.id == expense_id)
    )
    expense = result.scalar_one_or_none()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    await db.delete(expense)
    await db.flush()
    return None


@router.get("/trips/{trip_id}/expenses/summary", response_model=ExpenseSummary)
async def get_expense_summary(
    trip_id: UUID,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Expense).where(Expense.trip_id == trip_id)
    )
    expenses = result.scalars().all()

    total_spent = sum(e.amount for e in expenses)
    category_breakdown: dict[str, float] = {}
    for e in expenses:
        category_breakdown[e.category] = category_breakdown.get(e.category, 0) + e.amount

    trip_result = await db.execute(select(Trip).where(Trip.id == trip_id))
    trip = trip_result.scalar_one_or_none()
    planned_budget = trip.budget if trip else None
    duration = ((trip.end_date - trip.start_date).days + 1) if trip else 1

    return ExpenseSummary(
        total_spent=round(total_spent, 2),
        planned_budget=planned_budget,
        remaining_budget=round(planned_budget - total_spent, 2) if planned_budget else None,
        category_breakdown={k: round(v, 2) for k, v in category_breakdown.items()},
        daily_average=round(total_spent / duration, 2),
        percentage_used=round((total_spent / planned_budget) * 100, 2) if planned_budget and planned_budget > 0 else None,
    )


@router.post("/trips/{trip_id}/expenses/compare")
async def compare_expenses(
    trip_id: UUID,
    data: ExpenseCompareRequest,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Expense).where(Expense.trip_id == trip_id)
    )
    expenses = result.scalars().all()
    expense_dicts = [
        {"id": str(e.id), "category": e.category, "amount": e.amount, "date": str(e.date)}
        for e in expenses
    ]
    comparison = compare_actual_vs_planned(
        expense_dicts,
        data.planned_budget,
        data.category_budgets,
    )
    return comparison
