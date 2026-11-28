"""
API v1 Router Aggregator.
Combines all modular endpoints for health, AI assistant, AQI, impact, and community.
"""

from fastapi import APIRouter

from app.api.v1.endpoints import (
    aqi,
    assistant,
    community,
    health,
    iaq_twin,
    impact,
    inversion_radar,
)

api_router = APIRouter()

api_router.include_router(health.router, prefix="/health", tags=["Health"])
api_router.include_router(assistant.router, prefix="/assistant", tags=["Assistant"])
api_router.include_router(aqi.router, prefix="/aqi", tags=["Air Quality & Smog"])
api_router.include_router(
    iaq_twin.router, prefix="/iaq-twin", tags=["Virtual IAQ Twin"]
)
api_router.include_router(
    inversion_radar.router, prefix="/inversion-radar", tags=["Diurnal Inversion Radar"]
)
api_router.include_router(
    impact.router, prefix="/impact", tags=["Impact Quantification"]
)
api_router.include_router(
    community.router, prefix="/community", tags=["Community Actions"]
)
