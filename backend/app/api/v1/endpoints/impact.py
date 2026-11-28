"""
Direct Impact Quantification Endpoints.
Calculates personal and household PM2.5 inhalation averted, cigarette equivalents, and CO2 savings.
"""

from fastapi import APIRouter, Query, Request

from app.core.security import limiter, sanitize_input_text
from app.schemas.impact import (
    CommunityImpactAggregate,
    ImpactCalculationRequest,
    ImpactCalculationResponse,
)
from app.services.impact_service import impact_service

router = APIRouter()


@router.post("/calculate", response_model=ImpactCalculationResponse)
@limiter.limit("60/minute")
async def calculate_direct_impact(request: Request, payload: ImpactCalculationRequest):
    """
    Quantifies the mathematically verified direct impact of clean-air choices:
    - PM2.5 particulate mass averted from entering lungs (ug)
    - Equivalent smoked cigarettes avoided (Berkeley Earth model)
    - Household CO2 reduction from transit and heating/cooking alternatives (kg)
    """
    return impact_service.calculate_impact(payload)


@router.get("/community-aggregate", response_model=CommunityImpactAggregate)
@limiter.limit("60/minute")
async def get_community_aggregate(
    request: Request,
    community_name: str = Query(..., min_length=2, max_length=100),
    households_count: int = Query(default=120, ge=1, le=100000),
    mean_pm25_averted_ug: float = Query(default=2800.0, ge=0.0),
    mean_co2_saved_kg: float = Query(default=3.5, ge=0.0),
):
    """
    Aggregates impact metrics across neighborhood clean-air pods.
    """
    clean_name = sanitize_input_text(community_name)
    return impact_service.aggregate_community_impact(
        community_name=clean_name,
        household_count=households_count,
        mean_pm25_averted_ug=mean_pm25_averted_ug,
        mean_co2_saved_kg=mean_co2_saved_kg,
    )
