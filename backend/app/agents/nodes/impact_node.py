"""
Direct Impact Quantification Node.
Computes mathematically verified PM2.5 averted, cigarette equivalents, and carbon mitigation.
"""
from typing import Any

from app.agents.state import AtmosGraphState
from app.schemas.common import CommuteMode, CookingFuel
from app.schemas.impact import ImpactCalculationRequest
from app.services.impact_service import impact_service


def impact_quantifier_node(state: AtmosGraphState) -> dict[str, Any]:
    """
    Computes quantified direct impact based on:
    - Current outdoor PM2.5 concentration from AQI report
    - Estimated indoor filtration hours and Corsi-Rosenthal efficiency
    - Avoided commute and clean cooking shifts
    """
    location = state.get("location", "Urban Region")
    aqi_data = state.get("aqi_report") or {}
    pollutants = aqi_data.get("pollutants", {})
    current_pm25 = float(pollutants.get("pm25", 160.0))

    family = state.get("family_profile") or {}
    members = family.get("members", [])
    members_count = max(1, len(members))

    request = ImpactCalculationRequest(
        location=location,
        current_pm25_ugm3=current_pm25,
        hours_protected_indoors=10.0,
        indoor_filtration_efficiency=0.85,
        daily_commute_mode=CommuteMode.PETROL_DIESEL_CAR,
        sustainable_commute_adopted=CommuteMode.PUBLIC_TRANSIT,
        cooking_fuel_current=CookingFuel.LPG,
        cooking_fuel_shift=CookingFuel.INDUCTION,
        family_members_count=members_count,
    )

    impact_resp = impact_service.calculate_impact(request)

    return {
        "impact_metrics": impact_resp.model_dump(),
    }
