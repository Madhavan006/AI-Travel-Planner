from typing import Optional
from pydantic import BaseModel

class RecommendationRequest(BaseModel):
    destination: str
    budget: float
    duration: int
    travel_style: Optional[str] = None

class RecommendationResponse(BaseModel):
    recommendation: str
