"""
Pydantic Schemas for the GenAI Assistant requests, responses, and streaming events.
Ensures zero hardcoding and full compliance with Gemini Structured Outputs.
"""

from pydantic import BaseModel, Field, model_validator

from app.schemas.aqi import AQIReportResponse, SafeWindow
from app.schemas.family import FamilyProfile, VulnerabilitySummary
from app.schemas.hacks import IAQHack, SustainableAlternative
from app.schemas.impact import ImpactMetrics


class ToolCallTrace(BaseModel):
    tool_name: str = Field(
        ..., description="Deterministic tool or API function executed"
    )
    inputs: dict = Field(
        default_factory=dict, description="Exact parameters passed to tool"
    )
    output_summary: str = Field(
        ..., description="Deterministic result returned to agent"
    )
    status: str = Field(default="success", description="Execution status")
    source: str = Field(
        default="deterministic_python", description="Telemetry or formula source"
    )


class ChatMessage(BaseModel):
    role: str = Field(
        ...,
        pattern="^(user|assistant|system)$",
        description="Role of the message sender",
    )
    content: str = Field(..., min_length=1, description="Message text content")


class AssistantRequest(BaseModel):
    query: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="User's natural language question or scenario",
    )
    family_profile: FamilyProfile | None = Field(
        None, description="Optional custom family vulnerability parameters"
    )
    location_override: str | None = Field(
        None, description="Optional city or neighborhood override"
    )
    conversation_history: list[ChatMessage] = Field(
        default_factory=list, description="Prior conversation context"
    )

    @model_validator(mode="before")
    @classmethod
    def populate_aliases(cls, data: object) -> object:
        if isinstance(data, dict):
            if "query" not in data and "message" in data:
                data["query"] = data["message"]
            if "location_override" not in data and "location" in data:
                data["location_override"] = data["location"]
        return data


class AssistantResponse(BaseModel):
    answer: str = Field(
        ...,
        min_length=1,
        description="Empathetic, clear, scientifically grounded GenAI guidance",
    )
    location_analyzed: str = Field(
        ..., description="Location evaluated for air quality and smog dynamics"
    )
    tool_traces: list[ToolCallTrace] = Field(
        default_factory=list,
        description="Audit trail of exact tools called and deterministic outputs",
    )
    aqi_snapshot: AQIReportResponse | None = None
    vulnerability_summary: VulnerabilitySummary | None = None
    recommended_ventilation: SafeWindow | None = None
    indoor_hacks: list[IAQHack] = Field(
        default_factory=list, description="Actionable, low-cost DIY air hacks"
    )
    sustainable_alternatives: list[SustainableAlternative] = Field(
        default_factory=list, description="Daily routine shifts"
    )
    quantified_impact: ImpactMetrics | None = None
    grounding_citations: list[str] = Field(
        default_factory=list,
        description="Scientific literature, EPA, or WHO references justifying the guidance",
    )


class AssistantStreamChunk(BaseModel):
    event: str = Field(
        ..., description="Event type: 'token', 'node_start', 'node_finish', or 'done'"
    )
    node_name: str | None = None
    content: str | None = None
