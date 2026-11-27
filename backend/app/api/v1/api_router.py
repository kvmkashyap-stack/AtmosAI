"""
API v1 Router Aggregator.
Combines all modular endpoints for health, AI assistant, AQI, impact, and community.
"""
from fastapi import APIRouter

from app.api.v1.endpoints import aqi, assistant, community, health, impact

api_router = APIRouter()

api_router.include_router(health.router, prefix="/health", tags=["Health"])
api_router.include_router(assistant.router, prefix="/assistant", tags=["Assistant"])
api_router.include_router(aqi.router, prefix="/aqi", tags=["Air Quality & Smog"])
api_router.include_router(impact.router, prefix="/impact", tags=["Impact Quantification"])
api_router.include_router(community.router, prefix="/community", tags=["Community Actions"])
