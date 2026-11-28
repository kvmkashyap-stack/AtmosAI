"""
Unit tests for AQI and winter smog calculation services.
Verifies pollutants breakdown, nocturnal thermal inversion physics, and ventilation windows.
"""
import pytest

from app.schemas.common import AQICategory, InversionRiskLevel
from app.services.aqi_service import aqi_service


@pytest.mark.asyncio
async def test_aqi_service_telemetry():
    """Verify AQI service returns valid pollutants and inversion telemetry."""
    report = await aqi_service.get_city_aqi("Delhi")
    assert "delhi" in report.city.lower()
    assert report.aqi > 0
    assert report.pollutants.pm25 > 0
    assert report.pollutants.pm10 > 0
    assert report.thermal_inversion is not None
    assert report.thermal_inversion.inversion_layer_strength is not None
    assert len(report.health_recommendation) > 0


def test_ventilation_window_calculation():
    """Verify safe ventilation window avoids nocturnal inversions and targets peak solar convective hours."""
    vent = aqi_service.compute_ventilation_windows("Delhi")
    assert vent.city == "Delhi"
    assert vent.optimal_window is not None
    assert "13:00" in vent.optimal_window.start_time
    assert len(vent.danger_hours) >= 1
    assert any("Nocturnal" in d or "Radiation" in d for d in vent.danger_hours)


def test_categorize_aqi_all_brackets():
    """Verify standard EPA AQI category brackets."""
    assert aqi_service._categorize_aqi(25) == AQICategory.GOOD
    assert aqi_service._categorize_aqi(75) == AQICategory.MODERATE
    assert aqi_service._categorize_aqi(125) == AQICategory.UNHEALTHY_SENSITIVE
    assert aqi_service._categorize_aqi(175) == AQICategory.UNHEALTHY
    assert aqi_service._categorize_aqi(250) == AQICategory.VERY_UNHEALTHY
    assert aqi_service._categorize_aqi(350) == AQICategory.SEVERE
    assert aqi_service._categorize_aqi(450) == AQICategory.HAZARDOUS


def test_assess_thermal_inversion(mocker):
    """Verify thermal inversion risk assessments across night trapping and day dispersal."""
    # Test during daytime
    mock_dt = mocker.patch("app.services.aqi_service.datetime")
    mock_dt.now.return_value.hour = 14
    inv_day = aqi_service._assess_thermal_inversion(350)
    assert inv_day.is_active is False
    assert inv_day.inversion_layer_strength == InversionRiskLevel.LOW

    # Test during nighttime with high AQI
    mock_dt.now.return_value.hour = 23
    inv_night = aqi_service._assess_thermal_inversion(350)
    assert inv_night.is_active is True
    assert inv_night.inversion_layer_strength == InversionRiskLevel.SEVERE

    # Test with clean air (AQI <= 50)
    inv_clean = aqi_service._assess_thermal_inversion(40)
    assert inv_clean.is_active is False
    assert inv_clean.inversion_layer_strength == InversionRiskLevel.LOW


def test_generate_advisory_all_tiers():
    """Verify actionable health recommendations across severity levels."""
    assert "EXCELLENT AIR QUALITY" in aqi_service._generate_advisory(30)
    assert "MODERATE" in aqi_service._generate_advisory(80)
    assert "MODERATE/SENSITIVE" in aqi_service._generate_advisory(130)
    assert "UNHEALTHY" in aqi_service._generate_advisory(180)
    assert "VERY UNHEALTHY" in aqi_service._generate_advisory(250)
    assert "HAZARDOUS SMOG" in aqi_service._generate_advisory(350)


def test_winter_smog_physics_simulation():
    """Verify calibrated physics simulation fallback across diverse climate regions."""
    # Hotspot region
    delhi_sim = aqi_service._simulate_winter_smog_physics("Delhi", 28.61, 77.20)
    assert delhi_sim.aqi >= 50
    assert delhi_sim.pollutants.pm25 > 0

    # Coastal / moderate region
    mumbai_sim = aqi_service._simulate_winter_smog_physics("Mumbai", 19.07, 72.87)
    assert mumbai_sim.aqi > 0

    # General city produces valid AQI report
    general_sim = aqi_service._simulate_winter_smog_physics("London", 51.50, -0.12)
    assert general_sim.aqi > 0
    assert general_sim.category in list(AQICategory)

