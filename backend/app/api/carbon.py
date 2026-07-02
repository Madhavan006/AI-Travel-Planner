from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.carbon_footprint import CarbonFootprint
from app.models.trip import Trip
from app.schemas.carbon import (
    CarbonCalculationRequest,
    CarbonFootprintResponse,
    EcoAlternativesResponse,
)
from app.services.carbon_service import (
    calculate_total_footprint,
    suggest_eco_alternatives,
)

router = APIRouter(prefix="/api", tags=["Carbon"])


@router.post("/trips/{trip_id}/carbon/calculate", response_model=CarbonFootprintResponse)
async def calculate_carbon_footprint(
    trip_id: UUID,
    data: CarbonCalculationRequest,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = UUID(token_data.user_id)

    footprint_data = calculate_total_footprint(
        transport_mode=data.transport_mode,
        transport_distance_km=data.transport_distance_km,
        accommodation_type=data.accommodation_type,
        accommodation_nights=data.accommodation_nights,
        activities=data.activities,
    )

    alternatives = suggest_eco_alternatives(
        transport_mode=data.transport_mode,
        transport_distance_km=data.transport_distance_km,
        accommodation_type=data.accommodation_type,
        accommodation_nights=data.accommodation_nights,
    )

    existing = await db.execute(
        select(CarbonFootprint).where(
            CarbonFootprint.trip_id == trip_id,
            CarbonFootprint.user_id == user_id,
        )
    )
    old = existing.scalar_one_or_none()
    if old:
        await db.delete(old)

    footprint = CarbonFootprint(
        trip_id=trip_id,
        user_id=user_id,
        total_emissions=footprint_data["total_emissions"],
        transport_emissions=footprint_data["transport_emissions"],
        accommodation_emissions=footprint_data["accommodation_emissions"],
        activities_emissions=footprint_data["activities_emissions"],
        eco_friendly_alternatives=alternatives,
    )
    db.add(footprint)
    await db.flush()
    return CarbonFootprintResponse.model_validate(footprint)


@router.get("/trips/{trip_id}/carbon", response_model=CarbonFootprintResponse)
async def get_carbon_footprint(
    trip_id: UUID,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(CarbonFootprint).where(CarbonFootprint.trip_id == trip_id)
    )
    footprint = result.scalar_one_or_none()
    if not footprint:
        raise HTTPException(status_code=404, detail="Carbon footprint not found")
    return CarbonFootprintResponse.model_validate(footprint)


@router.get("/trips/{trip_id}/carbon/alternatives", response_model=EcoAlternativesResponse)
async def get_eco_alternatives(
    trip_id: UUID,
    token_data=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(CarbonFootprint).where(CarbonFootprint.trip_id == trip_id)
    )
    footprint = result.scalar_one_or_none()
    if not footprint or not footprint.eco_friendly_alternatives:
        raise HTTPException(status_code=404, detail="No alternatives data found")

    alt = footprint.eco_friendly_alternatives
    current_total = alt.get("current_footprint", {}).get("total_emissions", 0)
    alternatives_list = alt.get("eco_friendly_alternatives", [])
    reduction_pct = alt.get("reduction_percentage", 0)
    tips = alt.get("tips", [])

    total_eco = current_total * (1 - reduction_pct / 100) if reduction_pct > 0 else current_total
    return EcoAlternativesResponse(
        current_total=current_total,
        eco_total=round(total_eco, 2),
        reduction_percentage=reduction_pct,
        alternatives=alternatives_list,
        suggestions=tips,
    )
