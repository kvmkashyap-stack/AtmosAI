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
    3. Records real deterministic tool execution trace.
    """
    location = state.get("location") or "Urban Region"
    if not location and state.get("family_profile"):
        location = state["family_profile"].get("location", "Urban Region")

    tool_traces = list(state.get("tool_executions", []))

    try:
        aqi_report = await aqi_service.get_city_aqi(location)
        report_dict = aqi_report.model_dump()

        tool_traces.append(
            {
                "tool_name": "fetch_live_aqi_telemetry",
                "inputs": {"city": location},
                "output_summary": f"AQI: {aqi_report.aqi} ({aqi_report.category.value}), PM2.5: {aqi_report.pollutants.pm25} µg/m³, Inversion: {'Active (Trapped < 100m)' if aqi_report.thermal_inversion.is_active else 'Normal'}",
                "status": "success",
                "source": aqi_report.data_source,
            }
        )

        return {
            "location": location,
            "aqi_report": report_dict,
            "thermal_inversion_active": aqi_report.thermal_inversion.is_active,
            "tool_executions": tool_traces,
        }
    except Exception as exc:
        tool_traces.append(
            {
                "tool_name": "fetch_live_aqi_telemetry",
                "inputs": {"city": location},
                "output_summary": f"Fallback to Diurnal Physics Engine: {exc!s}",
                "status": "fallback",
                "source": "physics_estimation",
            }
        )
        return {
            "location": location,
            "error": f"AQI Node Warning: {exc!s}",
            "tool_executions": tool_traces,
        }
