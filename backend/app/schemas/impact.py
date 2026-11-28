"""
Pydantic Schemas for Direct Impact Quantification.
Mathematical and scientific verification models for particulate exposure averted and emissions mitigated.
No hardcoded impact numbers - dynamic calculations based on real atmospheric equations.
"""

from pydantic import BaseModel, Field

from app.schemas.common import CommuteMode, CookingFuel


class ImpactCalculationRequest(BaseModel):
    location: str = Field(
        ..., min_length=2, description="Target city or monitoring station"
    )
    current_pm25_ugm3: float = Field(
        ..., ge=0.0, description="Outdoor PM2.5 concentration in ug/m3"
    )
    hours_protected_indoors: float = Field(
        ..., ge=0.0, le=24.0, description="Hours spent in filtered indoor space"
    )
    indoor_filtration_efficiency: float = Field(
        default=0.80,
        ge=0.0,
        le=0.99,
        description="Efficiency fraction of indoor filter (e.g., 0.85 for HEPA / Corsi-Rosenthal)",
    )
    daily_commute_mode: CommuteMode = Field(..., description="Current transport mode")
    sustainable_commute_adopted: CommuteMode | None = Field(
        None,
        description="Alternative green transit mode adopted (e.g. electric transit, carpooling)",
    )
    cooking_fuel_current: CookingFuel = Field(
        ..., description="Current primary cooking fuel"
    )
    cooking_fuel_shift: CookingFuel | None = Field(
        None, description="Shifted cooking fuel (e.g., induction)"
    )
    family_members_count: int = Field(
        default=1, ge=1, le=30, description="Total family members protected"
    )


class ImpactMetrics(BaseModel):
    pm25_inhaled_baseline_ug: float = Field(
        ...,
        ge=0.0,
        description="Micrograms of PM2.5 that would be inhaled without protective routines",
    )
    pm25_inhaled_with_actions_ug: float = Field(
        ...,
        ge=0.0,
        description="Micrograms of PM2.5 inhaled after applying routines and hacks",
    )
    pm25_averted_ug: float = Field(
        ...,
        ge=0.0,
        description="Net PM2.5 particulate mass prevented from entering the lungs",
    )
    cigarette_equivalents_averted: float = Field(
        ...,
        ge=0.0,
        description="Equivalent number of smoked cigarettes avoided (Berkeley Earth standard)",
    )
    daily_co2_reduction_kg: float = Field(
        ...,
        ge=0.0,
        description="Kilograms of CO2 emissions prevented through green alternatives",
    )


class ImpactCalculationResponse(BaseModel):
    metrics: ImpactMetrics
    scientific_methodology: str = Field(
        ...,
        description="Explanation of inhalation equations and Berkeley Earth cigarette equivalence math",
    )
    family_wide_benefit_summary: str = Field(
        ...,
        description="Clear human explanation of how their choices protected their family",
    )
    monthly_projected_savings_summary: str = Field(
        ...,
        description="30-day extrapolated protection if routine is maintained throughout winter smog season",
    )


class CommunityImpactAggregate(BaseModel):
    community_name: str
    active_households_count: int = Field(..., ge=1)
    total_pm25_averted_grams: float = Field(..., ge=0.0)
    total_cigarette_equivalents_averted: float = Field(..., ge=0.0)
    total_co2_saved_metric_tons: float = Field(..., ge=0.0)
    most_effective_hack: str
