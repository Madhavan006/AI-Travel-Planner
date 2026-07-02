import logging
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.trip import Trip
from app.schemas.trip import TripCreate, TripListResponse, TripResponse, TripUpdate

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/trips", tags=["Trips"])


@router.get("", response_model=TripListResponse)
async def list_trips(
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    try:
        user_id = UUID(token_data.user_id)
        result = await db.execute(
            select(Trip)
            .where(Trip.user_id == user_id)
            .order_by(Trip.created_at.desc())
        )
        trips = result.scalars().all()
        logger.info(f"Listed {len(trips)} trips for user {user_id}")
        return TripListResponse(
            trips=[TripResponse.model_validate(t) for t in trips],
            total=len(trips),
        )
    except SQLAlchemyError as e:
        logger.error(f"Database error listing trips: {e}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")


@router.get("/upcoming", response_model=list[TripResponse])
async def get_upcoming_trips(
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    try:
        from datetime import date
        user_id = UUID(token_data.user_id)
        result = await db.execute(
            select(Trip)
            .where(Trip.user_id == user_id, Trip.start_date >= date.today())
            .order_by(Trip.start_date.asc())
        )
        trips = result.scalars().all()
        return [TripResponse.model_validate(t) for t in trips]
    except SQLAlchemyError as e:
        logger.error(f"Database error listing upcoming trips: {e}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")


@router.post("", response_model=TripResponse, status_code=201)
async def create_trip(
    data: TripCreate,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    try:
        if not data.destination or not data.destination.strip():
            raise HTTPException(status_code=400, detail="Destination is required.")
        if not data.start_date:
            raise HTTPException(status_code=400, detail="Start date is required.")
        if not data.end_date:
            raise HTTPException(status_code=400, detail="End date is required.")
        if data.end_date < data.start_date:
            raise HTTPException(status_code=400, detail="End date must be after start date.")
        if data.budget is not None and data.budget < 0:
            raise HTTPException(status_code=400, detail="Budget cannot be negative.")

        user_id = UUID(token_data.user_id)
        trip = Trip(
            user_id=user_id,
            destination=data.destination.strip(),
            start_date=data.start_date,
            end_date=data.end_date,
            budget=data.budget,
            interests=data.interests,
            travel_style=data.travel_style or "comfort",
        )
        db.add(trip)
        await db.flush()
        await db.refresh(trip)
        logger.info(f"Trip created: {trip.id} -> {trip.destination} by user {user_id}")
        return TripResponse.model_validate(trip)
    except HTTPException:
        raise
    except SQLAlchemyError as e:
        logger.error(f"Database error creating trip: {e}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        logger.error(f"Unexpected error creating trip: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create trip: {str(e)}")


@router.get("/{trip_id}", response_model=TripResponse)
async def get_trip(
    trip_id: UUID,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    try:
        result = await db.execute(
            select(Trip).where(Trip.id == trip_id, Trip.user_id == UUID(token_data.user_id))
        )
        trip = result.scalar_one_or_none()
        if not trip:
            raise HTTPException(status_code=404, detail="Trip not found")
        return TripResponse.model_validate(trip)
    except HTTPException:
        raise
    except SQLAlchemyError as e:
        logger.error(f"Database error getting trip {trip_id}: {e}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")


@router.put("/{trip_id}", response_model=TripResponse)
async def update_trip(
    trip_id: UUID,
    data: TripUpdate,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    try:
        result = await db.execute(
            select(Trip).where(Trip.id == trip_id, Trip.user_id == UUID(token_data.user_id))
        )
        trip = result.scalar_one_or_none()
        if not trip:
            raise HTTPException(status_code=404, detail="Trip not found")
        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(trip, key, value)
        await db.flush()
        await db.refresh(trip)
        logger.info(f"Trip updated: {trip.id}")
        return TripResponse.model_validate(trip)
    except HTTPException:
        raise
    except SQLAlchemyError as e:
        logger.error(f"Database error updating trip {trip_id}: {e}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        logger.error(f"Unexpected error updating trip {trip_id}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to update trip: {str(e)}")


@router.delete("/{trip_id}", status_code=204)
async def delete_trip(
    trip_id: UUID,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    try:
        result = await db.execute(
            select(Trip).where(Trip.id == trip_id, Trip.user_id == UUID(token_data.user_id))
        )
        trip = result.scalar_one_or_none()
        if not trip:
            raise HTTPException(status_code=404, detail="Trip not found")
        await db.delete(trip)
        await db.flush()
        logger.info(f"Trip deleted: {trip_id} by user {token_data.user_id}")
        return None
    except HTTPException:
        raise
    except SQLAlchemyError as e:
        logger.error(f"Database error deleting trip {trip_id}: {e}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        logger.error(f"Unexpected error deleting trip {trip_id}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to delete trip: {str(e)}")
