"""
Pydantic Schemas for Virtual Indoor Air Quality (IAQ) Twin Simulator.
Implements EPA / ASHRAE Mass-Balance Differential Infiltration Physics.
"""

from enum import StrEnum

from pydantic import BaseModel, Field


class RoomType(StrEnum):
    BEDROOM = "bedroom"
    LIVING_ROOM = "living_room"
    NURSERY = "nursery"
    HOME_OFFICE = "home_office"


class SealingLevel(StrEnum):
    DRAFTY = "drafty"
    STANDARD = "standard"
    WEATHER_STRIPPED = "weather_stripped"


class PurificationMode(StrEnum):
    NONE = "none"
    DIY_CORSI_ROSENTHAL = "diy_corsi_rosenthal"
    HEPA_STANDARD = "hepa_standard"
    HEPA_HIGH_CAPACITY = "hepa_high_capacity"


class IAQSimulationRequest(BaseModel):
    outdoor_pm25: float = Field(
        ..., ge=0.0, le=1500.0, description="Real-time outdoor PM2.5 in ug/m3 from WAQI"
    )
    room_area_m2: float = Field(
        default=20.0,
        ge=5.0,
        le=200.0,
        description="Floor surface area in square meters",
    )
    ceiling_height_m: float = Field(
        default=2.7, ge=2.0, le=5.0, description="Ceiling height in meters"
    )
    sealing_level: SealingLevel = Field(
        default=SealingLevel.STANDARD, description="Window frame sealing tier"
    )
    purification_mode: PurificationMode = Field(
        default=PurificationMode.DIY_CORSI_ROSENTHAL,
        description="Active mechanical air filtration mode",
    )
    occupant_count: int = Field(
        default=2, ge=1, le=10, description="Number of residing occupants"
    )


class IAQSimulationResponse(BaseModel):
    outdoor_pm25: float
    outdoor_aqi: int
    indoor_pm25: float
    indoor_aqi: int
    indoor_category: str
    exposure_reduction_pct: float
    cadr_m3h: float
    air_changes_per_hour: float
    time_to_90pct_clean_minutes: float
    hourly_inhaled_dose_blocked_ug: float
    daily_cigarettes_avoided: float
    safety_tier: str
    physics_audit: dict[str, str | float]
