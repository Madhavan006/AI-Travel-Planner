from fastapi import APIRouter, HTTPException
from google import genai
from app.schemas.ai import RecommendationRequest, RecommendationResponse
from app.core.config import settings

router = APIRouter(prefix="/api/ai", tags=["AI"])

# Initialize genai client. Avoid using hardcoded api key.
# Read settings.GEMINI_API_KEY which loads from the environment variable GEMINI_API_KEY
client = genai.Client(api_key=settings.GEMINI_API_KEY)

@router.post("/recommendation", response_model=RecommendationResponse)
async def get_ai_recommendation(data: RecommendationRequest):
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY environment variable is not configured."
        )

    travel_style_str = data.travel_style if data.travel_style else "any"
    
    # Simplified prompt to return one concise recommendation (2–3 sentences, under 80 words)
    # including one budget-saving tip and one must-visit attraction.
    prompt = (
        "You are a travel assistant for students. "
        f"Based on the destination: {data.destination}, "
        f"budget: ${data.budget:.2f}, "
        f"duration: {data.duration} days, "
        f"and travel style: {travel_style_str}, "
        "provide one concise travel recommendation (2–3 sentences, under 80 words) "
        "that includes one budget-saving tip and one must-visit attraction."
    )

    try:
        # Try the default gemini-2.0-flash model first
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt,
        )
        recommendation_text = response.text
        if not recommendation_text:
            raise ValueError("No response content received from Gemini API.")
            
        return RecommendationResponse(recommendation=recommendation_text.strip())
    except Exception as e:
        error_msg = str(e)
        # Check if rate-limited or quota exhausted
        if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg:
            try:
                # Fallback to gemini-1.5-flash in case 2.0 quota is exhausted but 1.5 is available
                response = client.models.generate_content(
                    model="gemini-1.5-flash",
                    contents=prompt,
                )
                recommendation_text = response.text
                if recommendation_text:
                    return RecommendationResponse(recommendation=recommendation_text.strip())
            except Exception:
                pass
            
            # If both fail with rate limits, return a friendly 429 status code and message
            raise HTTPException(
                status_code=429,
                detail="Gemini API quota or rate limit exceeded. Please wait a moment and try again."
            )
            
        raise HTTPException(
            status_code=502,
            detail=f"Gemini API request failed: {error_msg}"
        )
