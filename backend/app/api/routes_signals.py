from fastapi import APIRouter
from app.schemas.signal import (
    SignalRecommendationRequest,
    SignalRecommendationResponse
)
from app.services.signal_service import SignalAdaptiveEngine

router = APIRouter(prefix="/signals", tags=["signals"])

@router.post("/recommend", response_model=SignalRecommendationResponse)
def get_signal_recommendation(req: SignalRecommendationRequest):
    """
    Simulates adaptive traffic signal optimization based on user-provided or camera-measured directional queues.
    Transparently compares adaptive Webster timing vs fixed 30s timing.
    """
    return SignalAdaptiveEngine.calculate_timings(req)
