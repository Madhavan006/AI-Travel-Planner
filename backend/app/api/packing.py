from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.packing_list import PackingList
from app.models.trip import Trip
from app.schemas.packing import PackingItemUpdate, PackingListResponse
from app.services.packing_service import generate_packing_list as gen_packing

router = APIRouter(prefix="/api", tags=["Packing"])


@router.post("/trips/{trip_id}/packing/generate", response_model=PackingListResponse)
async def generate_packing(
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

    existing = await db.execute(
        select(PackingList).where(
            PackingList.trip_id == trip_id,
            PackingList.user_id == user_id,
        )
    )
    old = existing.scalar_one_or_none()
    if old:
        await db.delete(old)

    packing_data = gen_packing(
        destination=trip.destination,
        start_date=str(trip.start_date),
        end_date=str(trip.end_date),
        interests=trip.interests,
    )

    packing_list = PackingList(
        trip_id=trip_id,
        user_id=user_id,
        items=packing_data.get("items", []),
        weather_based_suggestions=packing_data.get("weather_based_suggestions"),
    )
    db.add(packing_list)
    await db.flush()
    return PackingListResponse.model_validate(packing_list)


@router.get("/trips/{trip_id}/packing", response_model=PackingListResponse)
async def get_packing_list(
    trip_id: UUID,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = UUID(token_data.user_id)
    result = await db.execute(
        select(PackingList).where(
            PackingList.trip_id == trip_id,
            PackingList.user_id == user_id,
        )
    )
    packing_list = result.scalar_one_or_none()
    if not packing_list:
        raise HTTPException(status_code=404, detail="Packing list not found")
    return PackingListResponse.model_validate(packing_list)


@router.put("/packing/{packing_id}/item", response_model=PackingListResponse)
async def update_packing_item(
    packing_id: UUID,
    data: PackingItemUpdate,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(PackingList).where(PackingList.id == packing_id)
    )
    packing_list = result.scalar_one_or_none()
    if not packing_list:
        raise HTTPException(status_code=404, detail="Packing list not found")

    items = packing_list.items or []
    updated = False
    for item in items:
        if isinstance(item, dict) and item.get("name", "").lower() == data.item_name.lower():
            item["is_checked"] = data.is_checked
            updated = True
            break

    if not updated:
        raise HTTPException(
            status_code=404, detail=f"Item '{data.item_name}' not found in packing list"
        )

    packing_list.items = items
    await db.flush()
    return PackingListResponse.model_validate(packing_list)
