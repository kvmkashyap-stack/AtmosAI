"""
Pydantic Schemas for Family & Lifestyle Profiles.
No hardcoded user data - validates dynamic inputs from users or external sources.
"""

from pydantic import BaseModel, Field, field_validator

from app.schemas.common import AgeGroup, CommuteMode, CookingFuel, HousingType


class FamilyMember(BaseModel):
    name: str = Field(
        ...,
        min_length=1,
        max_length=100,
        description="Name or identifier of the family member",
    )
    age_group: AgeGroup = Field(
        ..., description="Vulnerability classification based on age"
    )
    has_respiratory_condition: bool = Field(
        False, description="Whether member has asthma, COPD, or chronic bronchitis"
    )
    has_cardiovascular_condition: bool = Field(
        False, description="Whether member has heart conditions exacerbated by PM2.5"
    )
    commute_mode: CommuteMode = Field(..., description="Primary daily commute mode")
    daily_outdoor_hours: float = Field(
        ..., ge=0.0, le=24.0, description="Hours spent outdoors daily"
    )

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Name cannot be empty or whitespace only")
        return cleaned


class FamilyProfile(BaseModel):
    location: str = Field(
        ...,
        min_length=2,
        max_length=150,
        description="User's city, neighborhood, or postal area",
    )
    housing_type: HousingType = Field(
        ..., description="Dwelling architecture and floor level"
    )
    has_air_purifier: bool = Field(
        ..., description="Whether household possesses mechanical HEPA filtration"
    )
    purifier_count: int = Field(
        default=0, ge=0, le=20, description="Number of operating air purifiers"
    )
    cooking_fuel: CookingFuel = Field(
        ..., description="Primary indoor cooking fuel source"
    )
    heating_source: str | None = Field(
        None, max_length=100, description="Winter heating mechanism"
    )
    members: list[FamilyMember] = Field(
        default_factory=list, description="List of all residing family members"
    )

    @field_validator("location")
    @classmethod
    def validate_location(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Location cannot be empty or whitespace")
        return cleaned


class VulnerabilitySummary(BaseModel):
    vulnerability_score: float = Field(
        ..., ge=0.0, le=100.0, description="Calculated aggregate family risk index"
    )
    high_risk_members_count: int = Field(
        ..., ge=0, description="Count of infants, seniors, or asthmatics"
    )
    primary_exposure_pathway: str = Field(
        ...,
        description="Dominant pathway of exposure (e.g., commute, indoor infiltration)",
    )
    personalized_warnings: list[str] = Field(
        default_factory=list, description="Targeted warnings for sensitive individuals"
    )
