"""
Central Schemas Package for AtmosAI.
Exports all typed schemas and enums without any hardcoded data.
"""

from app.schemas.aqi import (
    AQIReportResponse,
    PollutantsBreakdown,
    SafeWindow,
    ThermalInversionStatus,
    VentilationWindowResponse,
    WeatherSnapshot,
)
from app.schemas.assistant import (
    AssistantRequest,
    AssistantResponse,
    AssistantStreamChunk,
    ChatMessage,
)
from app.schemas.common import (
    AgeGroup,
    AQICategory,
    CommuteMode,
    CookingFuel,
    EfficiencyRating,
    HackCategory,
    HousingType,
    InversionRiskLevel,
)
from app.schemas.family import (
    FamilyMember,
    FamilyProfile,
    VulnerabilitySummary,
)
from app.schemas.hacks import (
    IAQHack,
    PlantFiltrationGuide,
    SustainableAlternative,
)
from app.schemas.impact import (
    CommunityImpactAggregate,
    ImpactCalculationRequest,
    ImpactCalculationResponse,
    ImpactMetrics,
)

__all__ = [
    "AQICategory",
    "AQIReportResponse",
    "AgeGroup",
    "AssistantRequest",
    "AssistantResponse",
    "AssistantStreamChunk",
    "ChatMessage",
    "CommunityImpactAggregate",
    "CommuteMode",
    "CookingFuel",
    "EfficiencyRating",
    "FamilyMember",
    "FamilyProfile",
    "HackCategory",
    "HousingType",
    "IAQHack",
    "ImpactCalculationRequest",
    "ImpactCalculationResponse",
    "ImpactMetrics",
    "InversionRiskLevel",
    "PlantFiltrationGuide",
    "PollutantsBreakdown",
    "SafeWindow",
    "SustainableAlternative",
    "ThermalInversionStatus",
    "VentilationWindowResponse",
    "VulnerabilitySummary",
    "WeatherSnapshot",
]
