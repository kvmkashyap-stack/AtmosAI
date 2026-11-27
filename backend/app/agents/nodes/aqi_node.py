"""
AQI & Winter Smog Atmospheric Collector Node.
Inspects local air quality index, PM2.5, PM10, and thermal inversion atmospheric trapping.
"""
from typing import Any

from app.agents.state import AtmosGraphState
from app.services.aqi_service import aqi_service


async def aqi_collector_node(state: AtmosGraphState) -> dict[str, Any]:
    """
    1. Resolves user location.
    2. Fetches AQI, pollutant breakdown, and winter inversion status.
    3. Returns updated atmospheric telemetry.
    """
    location = state.get("location") or "Urban Region"
    if not location and state.get("family_profile"):
        location = state["family_profile"].get("location", "Urban Region")

    try:
        aqi_report = await aqi_service.get_city_aqi(location)
        report_dict = aqi_report.model_dump()
        return {
            "location": location,
            "aqi_report": report_dict,
            "thermal_inversion_active": aqi_report.thermal_inversion.is_active,
        }
    except Exception as exc:
        return {
            "location": location,
            "error": f"AQI Node Warning: {exc!s}",
        }
