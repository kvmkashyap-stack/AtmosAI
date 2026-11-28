"""
Pydantic Schemas for Indoor Air Quality (IAQ) Hacks and Sustainable Alternatives.
Validates structural recommendations without hardcoded recommendations.
"""

from pydantic import BaseModel, Field

from app.schemas.common import EfficiencyRating, HackCategory


class IAQHack(BaseModel):
    title: str = Field(
        ...,
        min_length=3,
        max_length=150,
        description="Name of the hack (e.g., DIY Corsi-Rosenthal Box)",
    )
    category: HackCategory = Field(
        ..., description="Actionable category (filtration, sealing, etc.)"
    )
    estimated_cost_usd: float = Field(
        ..., ge=0.0, description="Estimated upfront material cost in USD"
    )
    estimated_setup_time_minutes: int = Field(
        ..., ge=1, le=480, description="Time required to construct or execute"
    )
    efficiency_rating: EfficiencyRating = Field(
        ..., description="Relative particulate clearance capability"
    )
    cadr_estimate_m3h: float | None = Field(
        None,
        ge=0.0,
        description="Estimated Clean Air Delivery Rate (CADR) in cubic meters per hour",
    )
    materials_needed: list[str] = Field(
        ..., min_length=1, description="Bill of materials or required tools"
    )
    step_by_step_instructions: list[str] = Field(
        ..., min_length=1, description="Sequential instructions"
    )
    scientific_rationale: str = Field(
        ...,
        min_length=10,
        description="Physics/chemical justification for why this hack works",
    )
    safety_precautions: list[str] = Field(
        default_factory=list,
        description="Crucial safety warnings (e.g., fan motor overheating)",
    )


class SustainableAlternative(BaseModel):
    current_practice: str = Field(
        ..., description="Standard high-emission or high-exposure habit"
    )
    recommended_alternative: str = Field(
        ..., description="Low-emission, clean-air alternative"
    )
    estimated_emission_reduction_pct: float = Field(
        ...,
        ge=0.0,
        le=100.0,
        description="Percentage reduction in personal carbon or particulate emissions",
    )
    lifestyle_impact: str = Field(
        ..., description="Effort required to integrate into daily routine"
    )
    health_benefit_summary: str = Field(
        ..., description="Direct respiratory or health advantage"
    )


class PlantFiltrationGuide(BaseModel):
    plant_name: str
    target_pollutants: list[str] = Field(
        ..., description="VOCs or particulates addressed (e.g., Formaldehyde, Benzene)"
    )
    light_requirement: str
    pet_toxicity: bool
    realistic_efficacy_disclaimer: str = Field(
        ...,
        description="Scientific caveat explaining that plants complement, but do not replace, mechanical filtration",
    )
