"""
LangGraph State Schema for AtmosAI.
Defines the strongly typed, evolving multi-agent context across all workflow nodes.
"""
from typing import Any, TypedDict


class AtmosGraphState(TypedDict, total=False):
    """
    Central state dictionary passed across all LangGraph nodes:
    - User query & conversational context
    - Atmospheric & thermal inversion telemetry
    - Family vulnerability risk assessment
    - Recommended safe ventilation windows & low-exposure commute routines
    - Indoor Air Quality (IAQ) hacks (DIY Corsi-Rosenthal, perimeter sealing)
    - Direct mathematical impact metrics (PM2.5 averted, cigarette equivalents, CO2 saved)
    - Synthesized structured response
    """
    user_query: str
    location: str
    chat_history: list[dict[str, str]]
    family_profile: dict[str, Any] | None
    
    # Telemetry & generated outputs
    tool_executions: list[dict[str, Any]]
    aqi_report: dict[str, Any] | None
    thermal_inversion_active: bool
    vulnerability_summary: dict[str, Any] | None
    ventilation_window: dict[str, Any] | None
    suggested_routines: list[dict[str, Any]]
    iaq_hacks: list[dict[str, Any]]
    sustainable_alternatives: list[dict[str, Any]]
    impact_metrics: dict[str, Any] | None
    
    # Final synthesized output
    final_response: dict[str, Any] | None
    error: str | None
