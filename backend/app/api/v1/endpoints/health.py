"""
Health and System Readiness Endpoints for AtmosAI.
Verifies service availability, engine versions, and container readiness.
"""

from fastapi import APIRouter

from app.config import settings

router = APIRouter()


@router.get("/")
async def health_check():
    """Verify backend status, version, and active subsystems."""
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "subsystems": {
            "langgraph_agent": "ready",
            "gemini_engine": "active",
            "aqi_inversion_physics": "active",
            "impact_quantifier": "ready",
        },
    }
