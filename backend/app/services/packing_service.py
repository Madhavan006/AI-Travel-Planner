from typing import Optional


CLOTHING_ITEMS = {
    "shirts": {"tropical": 5, "temperate": 4, "cold": 4, "arctic": 3},
    "pants": {"tropical": 3, "temperate": 3, "cold": 3, "arctic": 2},
    "underwear": {"base": 7},
    "socks": {"base": 7},
    "sleepwear": {"base": 2},
    "jacket": {"tropical": 0, "temperate": 1, "cold": 1, "arctic": 2},
    "sweater": {"tropical": 0, "temperate": 1, "cold": 2, "arctic": 3},
    "shorts": {"tropical": 3, "temperate": 1, "cold": 0, "arctic": 0},
    "swimwear": {"tropical": 2, "temperate": 1, "cold": 0, "arctic": 0},
    "rain_jacket": {"tropical": 1, "temperate": 1, "cold": 1, "arctic": 1},
    "scarf": {"tropical": 0, "temperate": 0, "cold": 1, "arctic": 1},
    "gloves": {"tropical": 0, "temperate": 0, "cold": 1, "arctic": 1},
    "hat": {"tropical": 1, "temperate": 0, "cold": 1, "arctic": 1},
    "warm_coat": {"tropical": 0, "temperate": 0, "cold": 1, "arctic": 2},
    "thermal_layer": {"tropical": 0, "temperate": 0, "cold": 1, "arctic": 2},
    "sunscreen_hat": {"tropical": 1, "temperate": 1, "cold": 0, "arctic": 0},
}

TOILETRIES = [
    "toothbrush", "toothpaste", "shampoo", "soap", "deodorant",
    "sunscreen", "lip_balm", "moisturizer", "razor", "first_aid_kit",
]

ELECTRONICS = [
    "phone", "charger", "power_bank", "earphones", "adapter",
]

DOCUMENTS = [
    "passport", "visa", "travel_insurance", "booking_confirmations",
    "id_card", "driver_license",
]


def _determine_climate(destination: str, month: int) -> str:
    northern_months = {"summer": [6, 7, 8], "winter": [12, 1, 2]}
    return "temperate"


def generate_weather_based_list(
    weather_condition: str, temperature_celsius: float
) -> list[dict]:
    items = []
    if temperature_celsius < 0:
        climate = "arctic"
    elif temperature_celsius < 10:
        climate = "cold"
    elif temperature_celsius < 20:
        climate = "temperate"
    else:
        climate = "tropical"

    for item, climate_counts in CLOTHING_ITEMS.items():
        qty = climate_counts.get(climate, 0) or climate_counts.get("base", 1)
        if qty > 0:
            items.append(
                {
                    "name": item.replace("_", " ").title(),
                    "category": "clothing",
                    "quantity": qty,
                    "is_checked": False,
                }
            )

    if "rain" in weather_condition.lower() or "drizzle" in weather_condition.lower():
        items.append(
            {
                "name": "Umbrella",
                "category": "accessories",
                "quantity": 1,
                "is_checked": False,
            }
        )

    return items


def generate_duration_based_list(duration_days: int) -> list[dict]:
    items = []
    for item in TOILETRIES:
        items.append(
            {
                "name": item.replace("_", " ").title(),
                "category": "toiletries",
                "quantity": 1,
                "is_checked": False,
            }
        )
    for item in ELECTRONICS:
        items.append(
            {
                "name": item.replace("_", " ").title(),
                "category": "electronics",
                "quantity": 1,
                "is_checked": False,
            }
        )
    for item in DOCUMENTS:
        items.append(
            {
                "name": item.replace("_", " ").title(),
                "category": "documents",
                "quantity": 1,
                "is_checked": False,
            }
        )
    return items


def generate_packing_list(
    destination: str,
    start_date: str,
    end_date: str,
    interests: Optional[list[str]] = None,
    weather_condition: str = "clear",
    temperature_celsius: float = 25.0,
) -> dict:
    import datetime
    start = datetime.date.fromisoformat(start_date)
    end = datetime.date.fromisoformat(end_date)
    duration_days = (end - start).days + 1

    weather_items = generate_weather_based_list(weather_condition, temperature_celsius)
    duration_items = generate_duration_based_list(duration_days)

    all_items = weather_items + duration_items
    seen = set()
    unique_items = []
    for item in all_items:
        key = item["name"].lower()
        if key not in seen:
            seen.add(key)
            unique_items.append(item)

    if interests:
        interest_items = []
        interest_map = {
            "hiking": [{"name": "Hiking Shoes", "category": "footwear", "quantity": 1, "is_checked": False}],
            "swimming": [{"name": "Swimsuit", "category": "clothing", "quantity": 1, "is_checked": False}],
            "photography": [{"name": "Camera", "category": "electronics", "quantity": 1, "is_checked": False}],
            "beach": [{"name": "Beach Towel", "category": "accessories", "quantity": 1, "is_checked": False}],
            "skiing": [{"name": "Ski Gear", "category": "equipment", "quantity": 1, "is_checked": False}],
            "camping": [{"name": "Camping Gear", "category": "equipment", "quantity": 1, "is_checked": False}],
        }
        for interest in interests:
            interest_items.extend(interest_map.get(interest.lower(), []))
        for item in interest_items:
            key = item["name"].lower()
            if key not in seen:
                seen.add(key)
                unique_items.append(item)

    suggestion_items = [i for i in weather_items if i not in unique_items[:len(weather_items)]]
    return {
        "items": unique_items,
        "weather_based_suggestions": {
            "weather_type": weather_condition,
            "temperature": temperature_celsius,
            "suggestions": [i["name"] for i in suggestion_items],
        },
    }
