from fastapi import APIRouter, Depends, Query

from app.core.security import get_current_user
from app.schemas.emergency import EmergencyListResponse, EmergencyPlaceResponse
from app.services.maps_service import get_nearby_places

router = APIRouter(prefix="/api/emergency", tags=["Emergency"])


async def _search_emergency(
    latitude: float,
    longitude: float,
    radius: int,
    place_type: str,
    label: str,
) -> EmergencyListResponse:
    places = await get_nearby_places(latitude, longitude, radius, place_type)
    emergency_places = []
    for p in places:
        emergency_places.append(
            EmergencyPlaceResponse(
                name=p["name"],
                address=p.get("address", ""),
                latitude=p["latitude"],
                longitude=p["longitude"],
                phone=p.get("phone"),
                rating=p.get("rating"),
                distance_km=round(
                    ((p["latitude"] - latitude) ** 2 + (p["longitude"] - longitude) ** 2) ** 0.5 * 111,
                    2,
                ),
                opening_hours="Open" if p.get("opening_hours") else "Unknown",
            )
        )
    return EmergencyListResponse(
        places=emergency_places,
        total=len(emergency_places),
        search_center={"latitude": latitude, "longitude": longitude},
    )


@router.get("/nearby", response_model=EmergencyListResponse)
async def get_nearby_emergency(
    latitude: float = Query(...),
    longitude: float = Query(...),
    radius: int = Query(2000),
    token_data=Depends(get_current_user),
):
    return await _search_emergency(
        latitude, longitude, radius, "emergency", "emergency"
    )


@router.get("/hospitals", response_model=EmergencyListResponse)
async def get_nearby_hospitals(
    latitude: float = Query(...),
    longitude: float = Query(...),
    radius: int = Query(2000),
    token_data=Depends(get_current_user),
):
    return await _search_emergency(
        latitude, longitude, radius, "hospital", "hospital"
    )


@router.get("/police", response_model=EmergencyListResponse)
async def get_nearby_police(
    latitude: float = Query(...),
    longitude: float = Query(...),
    radius: int = Query(2000),
    token_data=Depends(get_current_user),
):
    return await _search_emergency(
        latitude, longitude, radius, "police", "police"
    )


@router.get("/pharmacies", response_model=EmergencyListResponse)
async def get_nearby_pharmacies(
    latitude: float = Query(...),
    longitude: float = Query(...),
    radius: int = Query(2000),
    token_data=Depends(get_current_user),
):
    return await _search_emergency(
        latitude, longitude, radius, "pharmacy", "pharmacy"
    )


@router.get("/atms", response_model=EmergencyListResponse)
async def get_nearby_atms(
    latitude: float = Query(...),
    longitude: float = Query(...),
    radius: int = Query(2000),
    token_data=Depends(get_current_user),
):
    return await _search_emergency(
        latitude, longitude, radius, "atm", "atm"
    )
