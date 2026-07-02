from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.security import get_current_user
from app.schemas.weather import ForecastResponse, WeatherAdjustRequest, WeatherResponse
from app.services.ai_service import generate_chat_response
from app.services.weather_service import adjust_itinerary_for_weather, get_forecast

router = APIRouter(prefix="/api/weather", tags=["Weather"])


@router.get("/forecast", response_model=ForecastResponse)
async def get_weather_forecast(
    destination: str = Query(..., description="City or destination name"),
    start_date: str = Query(None, description="Start date (YYYY-MM-DD)"),
    end_date: str = Query(None, description="End date (YYYY-MM-DD)"),
    token_data=Depends(get_current_user),
):
    try:
        forecast = await get_forecast(destination, start_date, end_date)
        return ForecastResponse(
            location=destination,
            forecast=[WeatherResponse(**day) for day in forecast],
            generated_at=__import__("datetime").datetime.now(),
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=502, detail=f"Weather service error: {str(e)}"
        )


@router.post("/adjust-itinerary", response_model=dict)
async def adjust_itinerary(
    data: WeatherAdjustRequest,
    token_data=Depends(get_current_user),
):
    forecast_dicts = [f.model_dump() for f in data.forecast]
    try:
        result = await adjust_itinerary_for_weather(
            forecast=forecast_dicts,
            original_itinerary={
                "days": [
                    {
                        "day_number": i + 1,
                        "date": f.get("date", ""),
                        "activities": [],
                        "weather_notes": "",
                    }
                    for i, f in enumerate(data.forecast)
                ]
            },
        )
        return result
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Failed to adjust itinerary: {str(e)}"
        )
