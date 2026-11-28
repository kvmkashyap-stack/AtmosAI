"""
Unit tests for the health endpoint.
Verifies system readiness, version metadata, and subsystem status.
"""
import pytest

from app.api.v1.endpoints.health import health_check


@pytest.mark.asyncio
async def test_health_check_endpoint():
    """Test health endpoint returns 200 OK and healthy status."""
    data = await health_check()
    assert data["status"] == "healthy"
    assert "AtmosAI" in data["service"]
    assert "version" in data
    assert "subsystems" in data
    assert data["subsystems"]["gemini_engine"] == "active"
    assert data["subsystems"]["aqi_inversion_physics"] == "active"
    assert data["subsystems"]["impact_quantifier"] == "ready"
