"""
Endpoints for Diurnal Thermal Inversion Radar & Convective Window Countdown.
Provides boundary layer height tracking, trapping indexes, and live window timers.
"""

from fastapi import APIRouter, Query, Request

from app.core.security import limiter, sanitize_input_text
from app.schemas.inversion_radar import InversionRadarResponse
from app.services.inversion_radar_service import inversion_radar_service

router = APIRouter()


@router.get("/status", response_model=InversionRadarResponse)
@limiter.limit("120/minute")
async def get_inversion_radar_status(
    request: Request,
    city: str = Query(
        ..., min_length=1, max_length=100, description="Target city name"
    ),
):
    """
    Fetch live diurnal boundary layer physics, thermal inversion stage,
    seconds remaining until safe solar convective window, and 24h hourly curve.
    """
    sanitized_city = sanitize_input_text(city)
    return inversion_radar_service.generate_radar(sanitized_city)
