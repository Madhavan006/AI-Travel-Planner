from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, func, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.place import Place
from app.models.trip import Trip
from app.models.user import User
from app.models.expense import Expense
from app.schemas.auth import UserResponse, UserUpdate
from app.schemas.place import PlaceCreate, PlaceList, PlaceResponse, PlaceUpdate

router = APIRouter(prefix="/api/admin", tags=["Admin"])


async def _require_admin(token_data=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.id == UUID(token_data.user_id)))
    user = result.scalar_one_or_none()
    if not user or not user.is_admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


@router.get("/users", response_model=list[UserResponse])
async def list_users(
    admin=Depends(_require_admin),
    db: AsyncSession = Depends(get_db),
    limit: int = Query(100, le=500),
):
    result = await db.execute(select(User).order_by(User.created_at.desc()).limit(limit))
    users = result.scalars().all()
    return [UserResponse.model_validate(u) for u in users]


@router.put("/users/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: UUID,
    data: UserUpdate,
    admin=Depends(_require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(user, key, value)
    await db.flush()
    return UserResponse.model_validate(user)


@router.delete("/users/{user_id}", status_code=204)
async def delete_user(
    user_id: UUID,
    admin=Depends(_require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    await db.execute(delete(Trip).where(Trip.user_id == user_id))
    await db.execute(delete(Expense).where(Expense.user_id == user_id))
    await db.delete(user)
    await db.flush()
    return None


@router.get("/places", response_model=PlaceList)
async def list_places(
    admin=Depends(_require_admin),
    db: AsyncSession = Depends(get_db),
    limit: int = Query(100, le=500),
    offset: int = Query(0),
):
    result = await db.execute(
        select(Place).order_by(Place.created_at.desc()).offset(offset).limit(limit)
    )
    places = result.scalars().all()
    return PlaceList(
        places=[PlaceResponse.model_validate(p) for p in places],
        total=len(places),
    )


@router.post("/places", response_model=PlaceResponse, status_code=201)
async def add_place(
    data: PlaceCreate,
    admin=Depends(_require_admin),
    db: AsyncSession = Depends(get_db),
):
    place = Place(**data.model_dump())
    db.add(place)
    await db.flush()
    return PlaceResponse.model_validate(place)


@router.put("/places/{place_id}", response_model=PlaceResponse)
async def update_place(
    place_id: UUID,
    data: PlaceUpdate,
    admin=Depends(_require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Place).where(Place.id == place_id))
    place = result.scalar_one_or_none()
    if not place:
        raise HTTPException(status_code=404, detail="Place not found")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(place, key, value)
    await db.flush()
    return PlaceResponse.model_validate(place)


@router.delete("/places/{place_id}", status_code=204)
async def delete_place(
    place_id: UUID,
    admin=Depends(_require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Place).where(Place.id == place_id))
    place = result.scalar_one_or_none()
    if not place:
        raise HTTPException(status_code=404, detail="Place not found")
    await db.delete(place)
    await db.flush()
    return None


@router.get("/analytics", response_model=dict)
async def get_platform_analytics(
    admin=Depends(_require_admin),
    db: AsyncSession = Depends(get_db),
):
    user_count = await db.execute(select(func.count(User.id)))
    trip_count = await db.execute(select(func.count(Trip.id)))
    expense_count = await db.execute(select(func.count(Expense.id)))
    place_count = await db.execute(select(func.count(Place.id)))

    total_budget = await db.execute(select(func.sum(Trip.budget)))
    total_expenses = await db.execute(select(func.sum(Expense.amount)))

    return {
        "total_users": user_count.scalar() or 0,
        "total_trips": trip_count.scalar() or 0,
        "total_expenses": expense_count.scalar() or 0,
        "total_places": place_count.scalar() or 0,
        "total_budget": round(total_budget.scalar() or 0, 2),
        "total_spent": round(total_expenses.scalar() or 0, 2),
    }
