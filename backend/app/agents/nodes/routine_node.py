"""
Low-Emission Routine & Ventilation Optimizer Node.
Calculates optimal daytime ventilation windows and safe commute shifts.
"""

from typing import Any

from app.agents.state import AtmosGraphState
from app.services.aqi_service import aqi_service


def routine_optimizer_node(state: AtmosGraphState) -> dict[str, Any]:
    """
    1. Computes optimal safe ventilation windows during solar convection.
    2. Identifies peak nocturnal inversion danger hours.
    3. Formulates low-emission and low-exposure daily routines.
    """
    location = state.get("location", "Urban Region")
    tool_traces = list(state.get("tool_executions", []))
    vent_response = aqi_service.compute_ventilation_windows(location)

    routines: list[dict[str, Any]] = [
        {
            "activity": "Ventilation Window",
            "time_window": "13:00 - 15:30",
            "guideline": "Open windows for a rapid 15-minute cross-ventilation flush while solar radiation elevates the boundary layer.",
        },
        {
            "activity": "Morning School & Office Commute",
            "time_window": "07:30 - 09:30",
            "guideline": "Peak nocturnal smog trap. Commuters must wear fitted N95 respirators or carpool with cabin filtration on recirculate.",
        },
        {
            "activity": "Evening Outdoor Activities",
            "time_window": "After 18:00",
            "guideline": "Avoid vigorous outdoor running or workouts. Inversion cap descends as ground temperature cools.",
        },
    ]

    opt_win = vent_response.optimal_window
    tool_traces.append(
        {
            "tool_name": "calculate_daylight_ventilation_window",
            "inputs": {"city": location, "projected_aqi": opt_win.projected_aqi},
            "output_summary": f"Safe Window: {opt_win.start_time} - {opt_win.end_time} ({opt_win.rationale[:60]}...)",
            "status": "success",
            "source": "diurnal_convective_boundary_layer_physics",
        }
    )

    return {
        "ventilation_window": vent_response.model_dump(),
        "suggested_routines": routines,
        "tool_executions": tool_traces,
    }
