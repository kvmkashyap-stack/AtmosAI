"""
Unit tests for AQI and winter smog calculation services.
Verifies pollutants breakdown, nocturnal thermal inversion physics, and ventilation windows.
"""
import pytest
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
