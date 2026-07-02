from datetime import date, datetime, timedelta
from typing import Any, Optional

import httpx

from app.core.config import settings

API_KEY = settings.OPENWEATHER_API_KEY
BASE_URL = "https://api.openweathermap.org/data/2.5"


async def _get(url: str, params: dict[str, Any]) -> dict:
    params["appid"] = API_KEY
    async with httpx.AsyncClient() as client:
        resp = await client.get(url, params=params)
        resp.raise_for_status()
        return resp.json()


async def get_coordinates(city: str) -> tuple[float, float]:
    url = "https://api.openweathermap.org/geo/1.0/direct"
    params = {"q": city, "limit": 1}
    data = await _get(url, params)
    if not data:
        raise ValueError(f"City not found: {city}")
    return data[0]["lat"], data[0]["lon"]


async def get_forecast(
    destination: str,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
) -> list[dict]:
    lat, lon = await get_coordinates(destination)
    params = {"lat": lat, "lon": lon, "units": "metric", "cnt": 16}
    data = await _get(f"{BASE_URL}/forecast", params)

    forecast_map: dict[str, dict] = {}
    for item in data.get("list", []):
        dt = datetime.fromtimestamp(item["dt"])
        day_key = dt.strftime("%Y-%m-%d")
        temp = item["main"]
        weather = item["weather"][0]
        if day_key not in forecast_map:
            forecast_map[day_key] = {
                "date": day_key,
                "temperature_high": temp["temp_max"],
                "temperature_low": temp["temp_min"],
                "condition": weather["description"],
                "humidity": temp.get("humidity"),
                "wind_speed": item["wind"]["speed"],
                "precipitation_chance": item.get("pop", 0) * 100,
                "icon": weather.get("icon"),
            }
        else:
            entry = forecast_map[day_key]
            entry["temperature_high"] = max(entry["temperature_high"], temp["temp_max"])
            entry["temperature_low"] = min(entry["temperature_low"], temp["temp_min"])
            if item.get("pop", 0) * 100 > entry.get("precipitation_chance", 0):
                entry["precipitation_chance"] = item["pop"] * 100

    forecast_list = list(forecast_map.values())
    forecast_list.sort(key=lambda x: x["date"])

    if start_date and end_date:
        filtered = []
        for day in forecast_list:
            if start_date <= day["date"] <= end_date:
                filtered.append(day)
        return filtered

    return forecast_list


async def get_current_weather(destination: str) -> dict:
    lat, lon = await get_coordinates(destination)
    params = {"lat": lat, "lon": lon, "units": "metric"}
    data = await _get(f"{BASE_URL}/weather", params)
    return {
        "temperature": data["main"]["temp"],
        "feels_like": data["main"]["feels_like"],
        "humidity": data["main"]["humidity"],
        "condition": data["weather"][0]["description"],
        "wind_speed": data["wind"]["speed"],
        "icon": data["weather"][0]["icon"],
        "visibility": data.get("visibility"),
        "clouds": data.get("clouds", {}).get("all"),
    }


async def get_weather_alerts(destination: str) -> list[dict]:
    lat, lon = await get_coordinates(destination)
    params = {"lat": lat, "lon": lon}
    data = await _get(f"{BASE_URL}/weather", params)
    alerts = data.get("alerts", [])
    return [
        {
            "event": alert.get("event"),
            "start": datetime.fromtimestamp(alert["start"]).isoformat(),
            "end": datetime.fromtimestamp(alert["end"]).isoformat(),
            "description": alert.get("description"),
            "tags": alert.get("tags", []),
        }
        for alert in alerts
    ]


async def adjust_itinerary_for_weather(
    forecast: list[dict],
    original_itinerary: dict,
) -> dict:
    adjusted = original_itinerary.copy()
    for day in adjusted.get("days", []):
        day_date = day.get("date", "")
        weather_for_day = None
        for f in forecast:
            if f["date"] == day_date:
                weather_for_day = f
                break
        if not weather_for_day:
            continue

        condition = (weather_for_day.get("condition", "") or "").lower()
        precip = weather_for_day.get("precipitation_chance", 0) or 0
        wind = weather_for_day.get("wind_speed", 0) or 0

        day["weather_notes"] = f"Expected: {weather_for_day.get('condition', '')}. "
        day["weather_notes"] += f"Temp: {weather_for_day.get('temperature_low', '')}-{weather_for_day.get('temperature_high', '')}C. "

        if "rain" in condition or precip > 50:
            day["weather_notes"] += "High chance of rain. Consider indoor activities."
            for activity in day.get("activities", []):
                if activity.get("category") in ["outdoor", "nature"]:
                    activity["description"] = (
                        activity.get("description", "") + " (Weather-dependent)"
                    )
        elif "snow" in condition:
            day["weather_notes"] += "Snow expected. Pack warm clothes."
        elif wind > 20:
            day["weather_notes"] += "Strong winds expected."
        elif any(
            hot in condition or "clear" in condition
            for hot in ["hot", "clear", "sunny"]
        ):
            day["weather_notes"] += "Good weather for outdoor activities."

    return adjusted
