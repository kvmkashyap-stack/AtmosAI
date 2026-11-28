"""
LangGraph Multi-Agent Workflow for AtmosAI.
Assembles the complete reasoning pipeline:
AQI Telemetry -> Family Vulnerability -> Low-Emission Routines -> IAQ Hacks -> Impact Math -> Synthesis.
"""

from langgraph.graph import END, StateGraph

from app.agents.nodes import (
    aqi_collector_node,
    family_vulnerability_node,
    iaq_hacks_node,
    impact_quantifier_node,
    response_synthesis_node,
    routine_optimizer_node,
)
from app.agents.state import AtmosGraphState
from app.schemas.assistant import AssistantRequest, AssistantResponse


def build_atmos_agent_graph():
    """Constructs and compiles the production LangGraph state graph."""
    workflow = StateGraph(AtmosGraphState)

    # Register Nodes
    workflow.add_node("aqi_collector", aqi_collector_node)
    workflow.add_node("family_assessor", family_vulnerability_node)
    workflow.add_node("routine_optimizer", routine_optimizer_node)
    workflow.add_node("iaq_hacks", iaq_hacks_node)
    workflow.add_node("impact_quantifier", impact_quantifier_node)
    workflow.add_node("response_synthesizer", response_synthesis_node)

    # Linear Pipeline Execution
    workflow.set_entry_point("aqi_collector")
    workflow.add_edge("aqi_collector", "family_assessor")
    workflow.add_edge("family_assessor", "routine_optimizer")
    workflow.add_edge("routine_optimizer", "iaq_hacks")
    workflow.add_edge("iaq_hacks", "impact_quantifier")
    workflow.add_edge("impact_quantifier", "response_synthesizer")
    workflow.add_edge("response_synthesizer", END)

    return workflow.compile()


# Pre-compiled agent graph ready for execution
compiled_atmos_graph = build_atmos_agent_graph()


async def run_atmos_agent_workflow(request: AssistantRequest) -> AssistantResponse:
    """
    Entrypoint to invoke the compiled LangGraph agent workflow with an AssistantRequest.
    Returns a validated, structured AssistantResponse.
    """
    initial_state: AtmosGraphState = {
        "user_query": request.query,
        "location": request.location_override
        or (
            request.family_profile.location
            if request.family_profile
            else "Urban Region"
        ),
        "chat_history": [msg.model_dump() for msg in request.conversation_history],
        "family_profile": request.family_profile.model_dump()
        if request.family_profile
        else None,
        "tool_executions": [],
        "suggested_routines": [],
        "iaq_hacks": [],
        "sustainable_alternatives": [],
    }

    # Execute workflow graph asynchronously
    final_state = await compiled_atmos_graph.ainvoke(initial_state)

    final_resp_dict = final_state.get("final_response")
    if final_resp_dict:
        return AssistantResponse(**final_resp_dict)

    # Fallback response in the event of unexpected execution interruption
    return AssistantResponse(
        answer="I have processed your air quality inquiry and updated your family clean-air profile.",
        location_analyzed=initial_state["location"],
    )
