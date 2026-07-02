from typing import Optional

TRANSPORT_EMISSIONS = {
    "flight": 0.255,
    "flight_economy": 0.255,
    "flight_business": 0.365,
    "flight_first": 0.475,
    "car": 0.170,
    "car_petrol": 0.170,
    "car_diesel": 0.155,
    "car_electric": 0.050,
    "bus": 0.105,
    "bus_local": 0.105,
    "bus_long_distance": 0.070,
    "train": 0.041,
    "train_electric": 0.010,
    "train_diesel": 0.060,
    "subway": 0.050,
    "taxi": 0.200,
    "bicycle": 0.0,
    "walking": 0.0,
    "motorcycle": 0.100,
    "ferry": 0.115,
}

ACCOMMODATION_EMISSIONS = {
    "hotel_luxury": 60.0,
    "hotel_mid_range": 30.0,
    "hotel_budget": 20.0,
    "hostel": 15.0,
    "guesthouse": 18.0,
    "vacation_rental": 25.0,
    "camping": 5.0,
    "resort": 50.0,
}

ACTIVITY_EMISSIONS = {
    "scuba_diving": 30.0,
    "skiing": 25.0,
    "safari": 40.0,
    "boat_tour": 20.0,
    "helicopter_ride": 150.0,
    "theme_park": 15.0,
    "museum": 2.0,
    "hiking": 0.0,
    "beach": 0.0,
    "shopping": 5.0,
    "fine_dining": 3.0,
    "local_tour": 10.0,
}


def calculate_transport_emissions(mode: str, distance_km: float) -> float:
    emission_factor = TRANSPORT_EMISSIONS.get(mode, 0.170)
    return round(distance_km * emission_factor, 2)


def calculate_accommodation_emissions(accommodation_type: str, nights: int) -> float:
    emission_factor = ACCOMMODATION_EMISSIONS.get(accommodation_type, 30.0)
    return round(nights * emission_factor, 2)


def calculate_activities_emissions(activities: Optional[list[str]] = None) -> float:
    if not activities:
        return 0.0
    total = 0.0
    for activity in activities:
        total += ACTIVITY_EMISSIONS.get(activity.lower().strip(), 5.0)
    return round(total, 2)


def calculate_total_footprint(
    transport_mode: str,
    transport_distance_km: float,
    accommodation_type: str,
    accommodation_nights: int,
    activities: Optional[list[str]] = None,
) -> dict:
    transport_emissions = calculate_transport_emissions(transport_mode, transport_distance_km)
    accommodation_emissions = calculate_accommodation_emissions(
        accommodation_type, accommodation_nights
    )
    activities_emissions = calculate_activities_emissions(activities)
    total = round(
        transport_emissions + accommodation_emissions + activities_emissions, 2
    )
    return {
        "transport_emissions": transport_emissions,
        "accommodation_emissions": accommodation_emissions,
        "activities_emissions": activities_emissions,
        "total_emissions": total,
    }


def suggest_eco_alternatives(
    transport_mode: str,
    transport_distance_km: float,
    accommodation_type: str,
    accommodation_nights: int,
) -> dict:
    current = calculate_total_footprint(
        transport_mode, transport_distance_km, accommodation_type, accommodation_nights
    )
    alternatives = []
    total_potential_reduction = 0.0

    transport_alternatives = {
        "flight": "train",
        "flight_economy": "train",
        "car": "train",
        "car_petrol": "car_electric",
        "car_diesel": "car_electric",
        "taxi": "bus",
        "bus_local": "train_electric",
    }

    if transport_mode in transport_alternatives:
        alt_mode = transport_alternatives[transport_mode]
        if alt_mode in TRANSPORT_EMISSIONS:
            alt_emissions = calculate_transport_emissions(alt_mode, transport_distance_km)
            reduction = current["transport_emissions"] - alt_emissions
            if reduction > 0:
                alternatives.append(
                    {
                        "category": "transport",
                        "current": transport_mode,
                        "alternative": alt_mode,
                        "emission_reduction_kg": round(reduction, 2),
                        "cost_impact": "cheaper" if alt_mode in ["bus", "train", "subway"] else "similar",
                        "description": f"Switch from {transport_mode} to {alt_mode} to reduce emissions by {reduction:.2f} kg CO2",
                    }
                )
                total_potential_reduction += reduction

    accommodation_alternatives = {
        "hotel_luxury": "hotel_mid_range",
        "hotel_mid_range": "hotel_budget",
        "hotel_budget": "hostel",
        "resort": "guesthouse",
        "vacation_rental": "hostel",
    }

    if accommodation_type in accommodation_alternatives:
        alt_acc = accommodation_alternatives[accommodation_type]
        if alt_acc in ACCOMMODATION_EMISSIONS:
            alt_emissions = calculate_accommodation_emissions(alt_acc, accommodation_nights)
            reduction = current["accommodation_emissions"] - alt_emissions
            if reduction > 0:
                alternatives.append(
                    {
                        "category": "accommodation",
                        "current": accommodation_type,
                        "alternative": alt_acc,
                        "emission_reduction_kg": round(reduction, 2),
                        "cost_impact": "cheaper",
                        "description": f"Switch from {accommodation_type} to {alt_acc} to reduce emissions by {reduction:.2f} kg CO2",
                    }
                )
                total_potential_reduction += reduction

    tips = [
        "Use public transportation instead of taxis or rental cars",
        "Choose eco-certified accommodations",
        "Pack light to reduce fuel consumption on flights",
        "Bring a reusable water bottle to avoid single-use plastics",
        "Support local businesses and eat locally-sourced food",
        "Turn off lights and AC when leaving your accommodation",
        "Walk or bike for short distances",
    ]

    reduction_pct = (
        round((total_potential_reduction / current["total_emissions"]) * 100, 1)
        if current["total_emissions"] > 0
        else 0
    )

    return {
        "current_footprint": current,
        "eco_friendly_alternatives": alternatives,
        "total_potential_reduction": round(total_potential_reduction, 2),
        "reduction_percentage": reduction_pct,
        "tips": tips,
    }
