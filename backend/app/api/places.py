from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_optional_user, get_current_user
from app.models.place import Place
from app.schemas.place import (
    HiddenGemsRequest,
    NearbySearchRequest,
    PlaceList,
    PlaceResponse,
)
from app.services.maps_service import get_nearby_places as maps_nearby
from app.services.maps_service import get_place_details as maps_details
from app.services.maps_service import search_places as maps_search

router = APIRouter(prefix="/api/places", tags=["Places"])


@router.get("", response_model=PlaceList)
async def search_places(
    q: str = Query("", description="Search query"),
    category: Optional[str] = Query(None),
    city: Optional[str] = Query(None),
    limit: int = Query(20, le=100),
    db: AsyncSession = Depends(get_db),
):
    query = select(Place)
    if q:
        query = query.where(Place.name.ilike(f"%{q}%"))
    if category:
        query = query.where(Place.category == category)
    if city:
        query = query.where(Place.city.ilike(f"%{city}%"))
    query = query.limit(limit)
    result = await db.execute(query)
    places = result.scalars().all()
    return PlaceList(
        places=[PlaceResponse.model_validate(p) for p in places],
        total=len(places),
    )


@router.get("/hidden-gems", response_model=PlaceList)
async def get_hidden_gems(
    city: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    student_friendly: bool = Query(False),
    db: AsyncSession = Depends(get_db),
):
    query = select(Place).where(Place.is_hidden_gem == True)
    if city:
        query = query.where(Place.city.ilike(f"%{city}%"))
    if category:
        query = query.where(Place.category == category)
    if student_friendly:
        query = query.where(Place.is_student_friendly == True)
    query = query.order_by(Place.rating.desc().nullslast()).limit(50)
    result = await db.execute(query)
    places = result.scalars().all()
    return PlaceList(
        places=[PlaceResponse.model_validate(p) for p in places],
        total=len(places),
    )


@router.get("/category/{category}", response_model=PlaceList)
async def get_places_by_category(
    category: str,
    city: Optional[str] = Query(None),
    limit: int = Query(50, le=100),
    db: AsyncSession = Depends(get_db),
):
    query = select(Place).where(Place.category == category)
    if city:
        query = query.where(Place.city.ilike(f"%{city}%"))
    query = query.order_by(Place.rating.desc().nullslast()).limit(limit)
    result = await db.execute(query)
    places = result.scalars().all()
    return PlaceList(
        places=[PlaceResponse.model_validate(p) for p in places],
        total=len(places),
    )


@router.post("/nearby", response_model=PlaceList)
async def get_nearby_places(
    data: NearbySearchRequest,
    db: AsyncSession = Depends(get_db),
):
    places = await maps_nearby(
        latitude=data.latitude,
        longitude=data.longitude,
        radius=data.radius,
        place_type=data.type or data.category,
    )
    place_objects = []
    for p in places:
        existing = await db.execute(
            select(Place).where(Place.google_place_id == p["google_place_id"])
        )
        place = existing.scalar_one_or_none()
        if place:
            place_objects.append(PlaceResponse.model_validate(place))
        else:
            place_objects.append(PlaceResponse(
                id=UUID(int=0),
                name=p["name"],
                description=None,
                category=data.category or "attraction",
                city="",
                country="",
                latitude=p["latitude"],
                longitude=p["longitude"],
                price_level=1,
                rating=p.get("rating"),
                is_hidden_gem=False,
                is_student_friendly=False,
                google_place_id=p.get("google_place_id"),
                created_at=None,
            ))
    return PlaceList(places=place_objects, total=len(place_objects))


@router.get("/{place_id}", response_model=PlaceResponse)
async def get_place(
    place_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Place).where(Place.id == place_id))
    place = result.scalar_one_or_none()
    if not place:
        raise HTTPException(status_code=404, detail="Place not found")
    return PlaceResponse.model_validate(place)
