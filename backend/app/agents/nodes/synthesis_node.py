"""
Response Synthesis Node for AtmosAI.
Assembles all multi-agent context into the final structured AssistantResponse.
"""

from typing import Any

from app.agents.state import AtmosGraphState
from app.schemas.aqi import AQIReportResponse, SafeWindow
from app.schemas.assistant import (
    AssistantRequest,
    ChatMessage,
    ToolCallTrace,
)
from app.schemas.family import FamilyProfile
from app.schemas.hacks import IAQHack, SustainableAlternative
from app.schemas.impact import ImpactMetrics
from app.services.gemini_service import gemini_service


async def response_synthesis_node(state: AtmosGraphState) -> dict[str, Any]:
    """
    Synthesizes the complete GenAI answer using Google Gemini or the clean-air reasoning engine.
    Packages outputs into the typed AssistantResponse schema.
    """
    user_query = state.get("user_query", "How do I protect my family from winter smog?")
    location = state.get("location", "Urban Region")
    family_profile_dict = state.get("family_profile")

    chat_history: list[ChatMessage] = [
        ChatMessage(role=msg.get("role", "user"), content=msg.get("content", ""))
        for msg in state.get("chat_history", [])
    ]

    family_profile_obj = (
        FamilyProfile(**family_profile_dict) if family_profile_dict else None
    )

    request = AssistantRequest(
        query=user_query,
        family_profile=family_profile_obj,
        location_override=location,
        conversation_history=chat_history,
    )

    context_data: dict[str, Any] = {
        "aqi_report": state.get("aqi_report"),
        "thermal_inversion_active": state.get("thermal_inversion_active"),
        "vulnerability_summary": state.get("vulnerability_summary"),
        "ventilation_window": state.get("ventilation_window"),
        "impact_metrics": state.get("impact_metrics"),
        "tool_executions": state.get("tool_executions", []),
    }

    assistant_resp = await gemini_service.generate_response(request, context_data)

    # Attach real deterministic tool executions
    if state.get("tool_executions"):
        assistant_resp.tool_traces = [
            ToolCallTrace(**trace) for trace in state["tool_executions"]
        ]

    if state.get("aqi_report"):
        assistant_resp.aqi_snapshot = AQIReportResponse(**state["aqi_report"])

    if state.get("ventilation_window") and state["ventilation_window"].get(
        "optimal_window"
    ):
        assistant_resp.recommended_ventilation = SafeWindow(
            **state["ventilation_window"]["optimal_window"]
        )

    if state.get("iaq_hacks"):
        assistant_resp.indoor_hacks = [IAQHack(**h) for h in state["iaq_hacks"]]

    if state.get("sustainable_alternatives"):
        assistant_resp.sustainable_alternatives = [
            SustainableAlternative(**a) for a in state["sustainable_alternatives"]
        ]

    if state.get("impact_metrics") and state["impact_metrics"].get("metrics"):
        assistant_resp.quantified_impact = ImpactMetrics(
            **state["impact_metrics"]["metrics"]
        )

    return {
        "final_response": assistant_resp.model_dump(),
    }
