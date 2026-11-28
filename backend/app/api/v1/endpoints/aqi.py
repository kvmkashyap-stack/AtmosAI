"""
Air Quality Index (AQI) & Winter Smog Endpoints for AtmosAI.
Provides real-time PM2.5, PM10, thermal inversion detection, and ventilation windows.
"""

from fastapi import APIRouter, Query, Request

from app.core.security import limiter, sanitize_input_text
from app.schemas.aqi import AQIReportResponse, VentilationWindowResponse
from app.services.aqi_service import aqi_service

router = APIRouter()


@router.get("/current", response_model=AQIReportResponse)
@limiter.limit("120/minute")
async def get_current_aqi(
    request: Request,
    city: str = Query(
        ..., min_length=1, max_length=100, description="Target city name"
    ),
    lat: float | None = Query(None, ge=-90.0, le=90.0),
    lon: float | None = Query(None, ge=-180.0, le=180.0),
):
    """
    Fetch current AQI, pollutants breakdown, and winter thermal inversion status.
    Protected by 15-minute in-memory caching for maximum server efficiency.
    """
    sanitized_city = sanitize_input_text(city)
    lat_val = lat if isinstance(lat, (int, float)) else None
    lon_val = lon if isinstance(lon, (int, float)) else None
    return await aqi_service.get_city_aqi(sanitized_city, lat_val, lon_val)


@router.get("/ventilation-window", response_model=VentilationWindowResponse)
@limiter.limit("120/minute")
async def get_ventilation_window(
    request: Request,
    city: str = Query(
        ..., min_length=1, max_length=100, description="Target city name"
    ),
):
    """
    Calculates safest daylight ventilation window when solar heating breaks the thermal inversion lid.
    Identifies dangerous smog stagnation hours to remain sealed.
    """
    sanitized_city = sanitize_input_text(city)
    return aqi_service.compute_ventilation_windows(sanitized_city)
