from fastapi import APIRouter, Depends, HTTPException

from app.core.security import get_current_user
from app.schemas.route import (
    RouteAlternativesRequest,
    RouteDirectionsRequest,
    RouteOptimizeRequest,
    RouteResponse,
)
from app.services.maps_service import (
    get_directions,
    get_route_alternatives,
    optimize_route as maps_optimize_route,
)

router = APIRouter(prefix="/api/routes", tags=["Routes"])


@router.post("/optimize", response_model=dict)
async def optimize_route(
    data: RouteOptimizeRequest,
    token_data=Depends(get_current_user),
):
    result = await maps_optimize_route(
        origin_lat=data.origin_lat,
        origin_lng=data.origin_lng,
        destination_lat=data.destination_lat,
        destination_lng=data.destination_lng,
        waypoints=data.waypoints,
        mode=data.mode,
    )
    if not result:
        raise HTTPException(status_code=404, detail="No route found")
    return result


@router.post("/directions", response_model=list[RouteResponse])
async def get_directions_api(
    data: RouteDirectionsRequest,
    token_data=Depends(get_current_user),
):
    routes = await get_directions(
        origin_lat=data.origin_lat,
        origin_lng=data.origin_lng,
        destination_lat=data.destination_lat,
        destination_lng=data.destination_lng,
        mode=data.mode,
        alternatives=data.alternatives,
    )
    if not routes:
        raise HTTPException(status_code=404, detail="No routes found")
    return [RouteResponse(**r) for r in routes]


@router.get("/alternatives", response_model=list[RouteResponse])
async def get_alternatives(
    origin_lat: float,
    origin_lng: float,
    destination_lat: float,
    destination_lng: float,
    mode: str = "driving",
    token_data=Depends(get_current_user),
):
    routes = await get_route_alternatives(
        origin_lat=origin_lat,
        origin_lng=origin_lng,
        destination_lat=destination_lat,
        destination_lng=destination_lng,
        mode=mode,
    )
    if not routes:
        raise HTTPException(status_code=404, detail="No alternative routes found")
    return [RouteResponse(**r) for r in routes]
