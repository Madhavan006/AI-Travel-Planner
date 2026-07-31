import json
from typing import Any, Optional

from openai import OpenAI

from app.core.config import settings

client = OpenAI(
    api_key=settings.GROK_API_KEY,
    base_url="https://api.x.ai/v1",
)


class TravelAssistant:
    def __init__(self):
        self.model = "grok-2-1212"

    def _generate(self, prompt: str) -> str:
        response = client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
        )
        return response.choices[0].message.content

    def _parse_json(self, text: str) -> Any:
        try:
            cleaned = text.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            if cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            return json.loads(cleaned.strip())
        except json.JSONDecodeError:
            return {"raw_response": text}

    def generate_itinerary(
        self,
        destination: str,
        start_date: str,
        end_date: str,
        interests: Optional[list[str]] = None,
        travel_style: str = "comfort",
        budget: Optional[float] = None,
    ) -> dict:
        prompt = f"""
Generate a detailed day-by-day travel itinerary for {destination}.
Trip dates: {start_date} to {end_date}
Travel style: {travel_style}
Interests: {interests or 'General tourism'}
{'Budget: $' + str(budget) if budget else 'No specific budget'}

Return a JSON object with this exact structure:
{{
  "days": [
    {{
      "day_number": 1,
      "date": "{start_date}",
      "activities": [
        {{
          "time": "09:00",
          "activity": "Activity name",
          "location": "Location name",
          "description": "Brief description",
          "estimated_cost": 0.0,
          "category": "attraction/food/transport/etc"
        }}
      ],
      "estimated_cost": 0.0,
      "transport_mode": "walking/public_transport/taxi",
      "weather_notes": "Expected weather conditions"
    }}
  ],
  "total_estimated_cost": 0.0,
  "tips": ["tip1", "tip2"]
}}
"""
        result = self._generate(prompt)
        return self._parse_json(result)

    def generate_chat_response(
        self, message: str, context: Optional[dict] = None
    ) -> str:
        context_str = ""
        if context:
            context_str = f"Context: {json.dumps(context)}\n"
        prompt = f"""{context_str}You are a helpful AI travel planning assistant. 
Answer the following travel-related question with practical advice:

User: {message}
Assistant:"""
        return self._generate(prompt)

    def generate_packing_list(
        self,
        destination: str,
        start_date: str,
        end_date: str,
        interests: Optional[list[str]] = None,
    ) -> dict:
        prompt = f"""
Generate a packing list for a trip to {destination} from {start_date} to {end_date}.
Interests: {interests or 'General'}

Return a JSON object:
{{
  "items": [
    {{
      "name": "Item name",
      "category": "clothing/toiletries/electronics/documents/other",
      "quantity": 1,
      "is_checked": false
    }}
  ],
  "weather_based_suggestions": {{
    "weather_type": "sunny/rainy/cold/mixed",
    "suggestions": ["suggestion1"]
  }}
}}
"""
        result = self._generate(prompt)
        return self._parse_json(result)

    def generate_budget_recommendations(
        self,
        destination: str,
        total_budget: float,
        duration_days: int,
        travel_style: str,
    ) -> dict:
        prompt = f"""
Recommend a budget allocation for a {duration_days}-day trip to {destination}.
Total budget: ${total_budget}
Travel style: {travel_style}

Return JSON:
{{
  "recommendations": {{
    "accommodation": {{ "amount": 0.0, "percentage": 0, "tips": ["tip"] }},
    "food": {{ "amount": 0.0, "percentage": 0, "tips": ["tip"] }},
    "transport": {{ "amount": 0.0, "percentage": 0, "tips": ["tip"] }},
    "activities": {{ "amount": 0.0, "percentage": 0, "tips": ["tip"] }},
    "shopping_misc": {{ "amount": 0.0, "percentage": 0, "tips": ["tip"] }},
    "emergency_fund": {{ "amount": 0.0, "percentage": 0, "tips": ["tip"] }}
  }},
  "daily_budget": 0.0,
  "savings_tips": ["tip1"]
}}
"""
        result = self._generate(prompt)
        return self._parse_json(result)

    def analyze_expenses(self, expenses: list[dict]) -> dict:
        prompt = f"""
Analyze these travel expenses and provide insights:
{json.dumps(expenses, indent=2)}

Return JSON:
{{
  "total_spent": 0.0,
  "category_analysis": {{
    "accommodation": {{ "total": 0.0, "percentage": 0, "assessment": "good/overspent/underspent" }},
    "food": {{ "total": 0.0, "percentage": 0, "assessment": "good/overspent/underspent" }},
    "transport": {{ "total": 0.0, "percentage": 0, "assessment": "good/overspent/underspent" }},
    "activities": {{ "total": 0.0, "percentage": 0, "assessment": "good/overspent/underspent" }},
    "shopping": {{ "total": 0.0, "percentage": 0, "assessment": "good/overspent/underspent" }},
    "misc": {{ "total": 0.0, "percentage": 0, "assessment": "good/overspent/underspent" }}
  }},
  "insights": ["insight1"],
  "savings_opportunities": ["opportunity1"]
}}
"""
        result = self._generate(prompt)
        return self._parse_json(result)

    def generate_carbon_footprint_alternatives(
        self,
        transport_mode: str,
        distance_km: float,
        accommodation_type: str,
        nights: int,
    ) -> dict:
        prompt = f"""
Suggest eco-friendly alternatives for this trip:
Transport: {transport_mode}, Distance: {distance_km}km
Accommodation: {accommodation_type}, Nights: {nights}

Return JSON:
{{
  "current_footprint": {{
    "transport_emissions": 0.0,
    "accommodation_emissions": 0.0,
    "total": 0.0
  }},
  "alternatives": [
    {{
      "category": "transport/accommodation",
      "current": "current option",
      "alternative": "eco-friendly option",
      "emission_reduction_kg": 0.0,
      "cost_impact": "cheaper/same/more expensive",
      "description": "description"
    }}
  ],
  "total_potential_reduction": 0.0,
  "tips": ["tip1"]
}}
"""
        result = self._generate(prompt)
        return self._parse_json(result)

    def generate_recommendations(self, user_data: dict) -> list[dict]:
        trip = user_data.get("trip", {})
        prompt = f"""
Generate 5 personalized travel recommendations for a trip to {trip.get('destination', 'unknown')}.

Trip details:
- Destination: {trip.get('destination', 'Unknown')}
- Budget: ${trip.get('budget', 0)}
- Duration: {trip.get('duration_days', 0)} days
- Interests: {trip.get('interests', 'General')}
- Travel Style: {trip.get('travel_style', 'Comfort')}

For this trip, generate exactly 5 recommendations, one of each type:

1. "attraction" - Must-visit attractions, landmarks, or hidden gems
2. "budget" - Budget-saving tips and money-saving suggestions
3. "transport" - Local transportation advice and best ways to get around
4. "food" - Food recommendations including local cuisine and restaurants
5. "safety" - Safety tips and travel precautions

Return a JSON array with exactly 5 objects using this structure:
[
  {{
    "type": "attraction",
    "title": "Clear recommendation title",
    "description": "Specific, actionable recommendation with details",
    "priority": "high/medium/low"
  }}
]

Keep descriptions concise (1-2 sentences) and specific to {trip.get('destination', 'the destination')}.
"""
        result = self._generate(prompt)
        parsed = self._parse_json(result)
        if isinstance(parsed, dict) and "raw_response" in parsed:
            return []
        if isinstance(parsed, list):
            return parsed
        return [parsed]


assistant = TravelAssistant()


def generate_itinerary(
    destination: str,
    start_date: str,
    end_date: str,
    interests: Optional[list[str]] = None,
    travel_style: str = "comfort",
    budget: Optional[float] = None,
) -> dict:
    return assistant.generate_itinerary(
        destination, start_date, end_date, interests, travel_style, budget
    )


def generate_chat_response(message: str, context: Optional[dict] = None) -> str:
    return assistant.generate_chat_response(message, context)


def generate_packing_list(
    destination: str,
    start_date: str,
    end_date: str,
    interests: Optional[list[str]] = None,
) -> dict:
    return assistant.generate_packing_list(destination, start_date, end_date, interests)


def generate_budget_recommendations(
    destination: str,
    total_budget: float,
    duration_days: int,
    travel_style: str,
) -> dict:
    return assistant.generate_budget_recommendations(
        destination, total_budget, duration_days, travel_style
    )


def analyze_expenses(expenses: list[dict]) -> dict:
    return assistant.analyze_expenses(expenses)


def generate_carbon_footprint_alternatives(
    transport_mode: str,
    distance_km: float,
    accommodation_type: str,
    nights: int,
) -> dict:
    return assistant.generate_carbon_footprint_alternatives(
        transport_mode, distance_km, accommodation_type, nights
    )