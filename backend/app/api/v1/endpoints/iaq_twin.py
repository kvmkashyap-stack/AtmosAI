"""
Endpoints for Virtual Indoor Air Quality (IAQ) Twin Simulator.
Calculates indoor PM2.5 infiltration using real-time outdoor WAQI telemetry and ASHRAE mass-balance physics.
"""
from fastapi import APIRouter, Body, Request

from app.core.security import limiter
from app.schemas.iaq_twin import IAQSimulationRequest, IAQSimulationResponse
from app.services.iaq_twin_service import iaq_twin_service

router = APIRouter()


@router.post("/simulate", response_model=IAQSimulationResponse)
@limiter.limit("120/minute")
async def simulate_room_air_quality(
    request: Request,
    payload: IAQSimulationRequest = Body(...),
):
    """
    Simulate real-time indoor air quality (PM2.5, AQI, ACH, and exposure reduction)
    based on live outdoor sensor data and room architecture.
    """
    return iaq_twin_service.simulate(payload)
