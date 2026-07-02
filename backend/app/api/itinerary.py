from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.itinerary import Itinerary
from app.models.trip import Trip
from app.schemas.itinerary import (
    ItineraryListResponse,
    ItineraryResponse,
    ItineraryUpdateRequest,
)
from app.services.ai_service import generate_itinerary

router = APIRouter(prefix="/api", tags=["Itinerary"])


@router.post("/trips/{trip_id}/itinerary/generate", response_model=ItineraryListResponse)
async def generate_trip_itinerary(
    trip_id: UUID,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = UUID(token_data.user_id)
    result = await db.execute(
        select(Trip).where(Trip.id == trip_id, Trip.user_id == user_id)
    )
    trip = result.scalar_one_or_none()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")

    ai_result = generate_itinerary(
        destination=trip.destination,
        start_date=str(trip.start_date),
        end_date=str(trip.end_date),
        interests=trip.interests,
        travel_style=trip.travel_style,
        budget=trip.budget,
    )

    existing = await db.execute(
        select(Itinerary).where(Itinerary.trip_id == trip_id)
    )
    for old in existing.scalars().all():
        await db.delete(old)

    days = ai_result.get("days", [])
    total_cost = 0.0
    created = []
    for day_data in days:
        itinerary = Itinerary(
            trip_id=trip_id,
            user_id=user_id,
            day_number=day_data.get("day_number", 1),
            date=trip.start_date,
            activities=day_data.get("activities", []),
            estimated_cost=day_data.get("estimated_cost", 0),
            transport_mode=day_data.get("transport_mode", "walking"),
            weather_notes=day_data.get("weather_notes"),
        )
        db.add(itinerary)
        await db.flush()
        created.append(itinerary)
        total_cost += itinerary.estimated_cost or 0

    await db.flush()
    return ItineraryListResponse(
        itinerary=[ItineraryResponse.model_validate(c) for c in created],
        total_days=len(created),
        total_estimated_cost=total_cost,
    )


@router.get("/trips/{trip_id}/itinerary", response_model=ItineraryListResponse)
async def get_trip_itinerary(
    trip_id: UUID,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Itinerary)
        .where(Itinerary.trip_id == trip_id)
        .order_by(Itinerary.day_number)
    )
    days = result.scalars().all()
    total_cost = sum(d.estimated_cost or 0 for d in days)
    return ItineraryListResponse(
        itinerary=[ItineraryResponse.model_validate(d) for d in days],
        total_days=len(days),
        total_estimated_cost=total_cost,
    )


@router.put("/trips/{trip_id}/itinerary/{day_id}", response_model=ItineraryResponse)
async def update_day_plan(
    trip_id: UUID,
    day_id: UUID,
    data: ItineraryUpdateRequest,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Itinerary).where(
            Itinerary.id == day_id,
            Itinerary.trip_id == trip_id,
        )
    )
    itinerary = result.scalar_one_or_none()
    if not itinerary:
        raise HTTPException(status_code=404, detail="Itinerary day not found")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if key == "activities" and value is not None:
            setattr(itinerary, key, [a.model_dump() for a in value])
        else:
            setattr(itinerary, key, value)
    await db.flush()
    return ItineraryResponse.model_validate(itinerary)


@router.post("/trips/{trip_id}/itinerary/save", response_model=list[ItineraryResponse])
async def save_itinerary(
    trip_id: UUID,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Itinerary).where(Itinerary.trip_id == trip_id)
    )
    days = result.scalars().all()
    for day in days:
        day.is_saved = True
    await db.flush()
    return [ItineraryResponse.model_validate(d) for d in days]


@router.put("/itinerary/{itinerary_id}/reorder", response_model=ItineraryResponse)
async def reorder_activities(
    itinerary_id: UUID,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Itinerary).where(Itinerary.id == itinerary_id)
    )
    itinerary = result.scalar_one_or_none()
    if not itinerary:
        raise HTTPException(status_code=404, detail="Itinerary not found")
    activities = itinerary.activities or []
    if isinstance(activities, list) and len(activities) > 1:
        activities.reverse()
        itinerary.activities = activities
        await db.flush()
    return ItineraryResponse.model_validate(itinerary)
