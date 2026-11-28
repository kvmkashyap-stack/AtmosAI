"""
GenAI Clean-Air Assistant Endpoints powered by LangGraph & Google Gemini.
Handles natural language queries, multi-turn clean-air guidance, and token streaming.
"""

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse

from app.agents.graph import run_atmos_agent_workflow
from app.core.exceptions import PromptInjectionException
from app.core.security import inspect_prompt_safety, limiter, sanitize_input_text
from app.schemas.assistant import AssistantRequest, AssistantResponse
from app.services.aqi_service import aqi_service
from app.services.gemini_service import gemini_service

router = APIRouter()


@router.post("/query", response_model=AssistantResponse)
@limiter.limit("60/minute")
async def query_assistant(request: Request, payload: AssistantRequest):
    """
    Executes the full multi-agent LangGraph workflow:
    1. Sanitizes user query and inspects for prompt injection.
    2. Runs atmospheric smog & thermal inversion analysis.
    3. Evaluates family vulnerability (infants, asthmatics).
    4. Proposes safe daylight ventilation windows.
    5. Recommends low-cost IAQ hacks (DIY Corsi-Rosenthal boxes, sealing).
    6. Calculates quantified direct impact (PM2.5 averted, cigarettes avoided, CO2 saved).
    """
    # Security: Inspect prompt safety and sanitize text
    is_safe, reason = inspect_prompt_safety(payload.query)
    if not is_safe:
        raise PromptInjectionException(reason)

    cleaned_query = sanitize_input_text(payload.query)
    sanitized_payload = payload.model_copy(update={"query": cleaned_query})

    # Execute LangGraph Multi-Agent Workflow
    response = await run_atmos_agent_workflow(sanitized_payload)
    return response


@router.post("/stream")
@limiter.limit("60/minute")
async def stream_assistant_response(request: Request, payload: AssistantRequest):
    """
    Streams GenAI response token-by-token via Server-Sent Events (SSE).
    Optimized for low latency, fast time-to-first-token, and smooth UI feedback.
    """
    is_safe, reason = inspect_prompt_safety(payload.query)
    if not is_safe:
        raise PromptInjectionException(reason)

    cleaned_query = sanitize_input_text(payload.query)
    sanitized_payload = payload.model_copy(update={"query": cleaned_query})

    loc = sanitized_payload.location_override or (
        sanitized_payload.family_profile.location
        if sanitized_payload.family_profile
        else "Urban Region"
    )
    aqi_report = await aqi_service.get_city_aqi(loc)
    context_data = {"aqi_report": aqi_report.model_dump()}

    return StreamingResponse(
        gemini_service.stream_tokens(sanitized_payload, context_data),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
