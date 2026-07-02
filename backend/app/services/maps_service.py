from typing import Any, Optional

import httpx

from app.core.config import settings

GOOGLE_MAPS_BASE = "https://maps.googleapis.com/maps/api"
API_KEY = settings.GOOGLE_MAPS_API_KEY


async def _get(url: str, params: dict[str, Any]) -> dict:
    params["key"] = API_KEY
    async with httpx.AsyncClient() as client:
        resp = await client.get(url, params=params)
        resp.raise_for_status()
        return resp.json()


async def _post(url: str, data: dict[str, Any]) -> dict:
    params = {"key": API_KEY}
    async with httpx.AsyncClient() as client:
        resp = await client.post(url, params=params, json=data)
        resp.raise_for_status()
        return resp.json()


async def search_places(query: str, location: Optional[str] = None) -> list[dict]:
    params: dict[str, Any] = {
        "query": query,
        "type": "tourist_attraction",
        "language": "en",
    }
    if location:
        params["location"] = location
        params["radius"] = 50000
    data = await _get(f"{GOOGLE_MAPS_BASE}/place/textsearch/json", params)
    results = []
    for place in data.get("results", []):
        results.append(
            {
                "google_place_id": place.get("place_id"),
                "name": place.get("name"),
                "address": place.get("formatted_address"),
                "latitude": place["geometry"]["location"]["lat"],
                "longitude": place["geometry"]["location"]["lng"],
                "rating": place.get("rating"),
                "price_level": place.get("price_level", 1),
                "types": place.get("types", []),
                "photos": place.get("photos", []),
            }
        )
    return results


async def get_directions(
    origin_lat: float,
    origin_lng: float,
    destination_lat: float,
    destination_lng: float,
    mode: str = "driving",
    alternatives: bool = False,
) -> list[dict]:
    params = {
        "origin": f"{origin_lat},{origin_lng}",
        "destination": f"{destination_lat},{destination_lng}",
        "mode": mode,
        "alternatives": str(alternatives).lower(),
        "language": "en",
    }
    data = await _get(f"{GOOGLE_MAPS_BASE}/directions/json", params)
    routes = []
    for route in data.get("routes", []):
        leg = route["legs"][0]
        routes.append(
            {
                "polyline": route.get("overview_polyline", {}).get("points"),
                "distance_km": leg["distance"]["value"] / 1000,
                "duration_minutes": leg["duration"]["value"] / 60,
                "steps": [
                    {
                        "instruction": step["html_instructions"],
                        "distance_km": step["distance"]["value"] / 1000,
                        "duration_minutes": step["duration"]["value"] / 60,
                        "travel_mode": step.get("travel_mode", "driving"),
                    }
                    for step in leg["steps"]
                ],
            }
        )
    return routes


async def optimize_route(
    origin_lat: float,
    origin_lng: float,
    destination_lat: float,
    destination_lng: float,
    waypoints: Optional[list[dict[str, float]]] = None,
    mode: str = "driving",
) -> dict:
    if not waypoints or len(waypoints) < 2:
        routes = await get_directions(
            origin_lat, origin_lng, destination_lat, destination_lng, mode, False
        )
        return routes[0] if routes else {}

    waypoints_str = "|".join(
        [f"{wp['lat']},{wp['lng']}" for wp in waypoints]
    )
    params = {
        "origin": f"{origin_lat},{origin_lng}",
        "destination": f"{destination_lat},{destination_lng}",
        "waypoints": f"optimize:true|{waypoints_str}",
        "mode": mode,
        "language": "en",
    }
    data = await _get(f"{GOOGLE_MAPS_BASE}/directions/json", params)
    routes = data.get("routes", [])
    if not routes:
        return {}
    route = routes[0]
    leg = route["legs"][0]
    waypoint_order = route.get("waypoint_order", [])
    optimized = []
    for idx in range(len(route["legs"])):
        leg_data = route["legs"][idx]
        optimized.append(
            {
                "distance_km": leg_data["distance"]["value"] / 1000,
                "duration_minutes": leg_data["duration"]["value"] / 60,
                "start_address": leg_data.get("start_address", ""),
                "end_address": leg_data.get("end_address", ""),
            }
        )
    return {
        "polyline": route.get("overview_polyline", {}).get("points"),
        "total_distance_km": leg["distance"]["value"] / 1000,
        "total_duration_minutes": leg["duration"]["value"] / 60,
        "waypoint_order": waypoint_order,
        "legs": optimized,
    }


async def get_nearby_places(
    latitude: float,
    longitude: float,
    radius: int = 1000,
    place_type: Optional[str] = None,
) -> list[dict]:
    params: dict[str, Any] = {
        "location": f"{latitude},{longitude}",
        "radius": radius,
        "language": "en",
    }
    if place_type:
        params["type"] = place_type
    data = await _get(f"{GOOGLE_MAPS_BASE}/place/nearbysearch/json", params)
    results = []
    for place in data.get("results", []):
        results.append(
            {
                "google_place_id": place.get("place_id"),
                "name": place.get("name"),
                "address": place.get("vicinity"),
                "latitude": place["geometry"]["location"]["lat"],
                "longitude": place["geometry"]["location"]["lng"],
                "rating": place.get("rating"),
                "types": place.get("types", []),
                "phone": place.get("formatted_phone_number"),
                "opening_hours": place.get("opening_hours", {}).get("open_now"),
            }
        )
    return results


async def get_place_details(place_id: str) -> dict:
    params = {
        "place_id": place_id,
        "fields": "name,formatted_address,geometry,rating,formatted_phone_number,opening_hours,types,price_level,photos,website,url",
        "language": "en",
    }
    data = await _get(f"{GOOGLE_MAPS_BASE}/place/details/json", params)
    result = data.get("result", {})
    return {
        "google_place_id": place_id,
        "name": result.get("name"),
        "address": result.get("formatted_address"),
        "latitude": result.get("geometry", {}).get("location", {}).get("lat"),
        "longitude": result.get("geometry", {}).get("location", {}).get("lng"),
        "rating": result.get("rating"),
        "price_level": result.get("price_level"),
        "phone": result.get("formatted_phone_number"),
        "types": result.get("types", []),
        "website": result.get("website"),
        "google_maps_url": result.get("url"),
        "opening_hours": result.get("opening_hours", {}),
        "photos": result.get("photos", []),
    }


async def calculate_distance_matrix(
    origins: list[tuple[float, float]],
    destinations: list[tuple[float, float]],
    mode: str = "driving",
) -> list[list[dict]]:
    origins_str = "|".join([f"{lat},{lng}" for lat, lng in origins])
    destinations_str = "|".join([f"{lat},{lng}" for lat, lng in destinations])
    params = {
        "origins": origins_str,
        "destinations": destinations_str,
        "mode": mode,
        "language": "en",
    }
    data = await _get(f"{GOOGLE_MAPS_BASE}/distancematrix/json", params)
    matrix = []
    for row in data.get("rows", []):
        row_data = []
        for element in row.get("elements", []):
            row_data.append(
                {
                    "distance_km": element["distance"]["value"] / 1000 if element.get("distance") else 0,
                    "duration_minutes": element["duration"]["value"] / 60 if element.get("duration") else 0,
                    "status": element.get("status"),
                }
            )
        matrix.append(row_data)
    return matrix


async def get_route_alternatives(
    origin_lat: float,
    origin_lng: float,
    destination_lat: float,
    destination_lng: float,
    mode: str = "driving",
) -> list[dict]:
    return await get_directions(
        origin_lat, origin_lng, destination_lat, destination_lng, mode, True
    )
