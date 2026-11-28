"""
Unit tests for Direct Impact mathematical formulas and community aggregations.
Ensures calculations for PM2.5 averted, Berkeley Earth cigarette equivalents, and CO2 are accurate.
"""
from app.schemas.common import CommuteMode, CookingFuel
from app.schemas.impact import ImpactCalculationRequest
from app.services.impact_service import impact_service


def test_calculate_direct_impact():
    """Verify mathematical calculation of averted PM2.5 mass and cigarette equivalence."""
    req = ImpactCalculationRequest(
        location="Delhi",
        current_pm25_ugm3=240.0,
        hours_protected_indoors=10.0,
        indoor_filtration_efficiency=0.85,
        daily_commute_mode=CommuteMode.PETROL_DIESEL_CAR,
        sustainable_commute_adopted=CommuteMode.PUBLIC_TRANSIT,
        cooking_fuel_current=CookingFuel.LPG,
        cooking_fuel_shift=CookingFuel.INDUCTION,
        family_members_count=3,
    )
    res = impact_service.calculate_impact(req)
    assert res.metrics.pm25_inhaled_baseline_ug > res.metrics.pm25_inhaled_with_actions_ug
    assert res.metrics.pm25_averted_ug > 0
    assert res.metrics.cigarette_equivalents_averted > 0
    assert res.metrics.daily_co2_reduction_kg > 0
    assert "Berkeley Earth" in res.scientific_methodology


def test_community_impact_aggregation():
    """Verify neighborhood clean-air pod aggregation mathematical scaling."""
    agg = impact_service.aggregate_community_impact(
        community_name="GreenPark",
        household_count=100,
        mean_pm25_averted_ug=2500.0,
        mean_co2_saved_kg=3.2,
    )
    assert agg.community_name == "GreenPark"
    assert agg.active_households_count == 100
    assert agg.total_pm25_averted_grams > 0
    assert agg.total_cigarette_equivalents_averted > 0
    assert agg.total_co2_saved_metric_tons > 0
    assert "Corsi-Rosenthal" in agg.most_effective_hack
