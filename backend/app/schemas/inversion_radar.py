"""
Pydantic Schemas for Diurnal Thermal Inversion Radar & Convective Window Countdown.
Tracks Planetary Boundary Layer (PBL) dynamics and atmospheric lid entrapment.
"""

from enum import StrEnum

from pydantic import BaseModel, Field


class InversionStage(StrEnum):
    NOCTURNAL_TRAP = "nocturnal_trap"
    MORNING_BREAKUP = "morning_breakup"
    CONVECTIVE_WINDOW_OPEN = "convective_window_open"
    EVENING_COLLAPSE = "evening_collapse"


class HourlyPBLSnapshot(BaseModel):
    hour: int = Field(..., ge=0, le=23)
    pbl_height_meters: float = Field(..., ge=50.0, le=2500.0)
    trapping_index_pct: float = Field(..., ge=0.0, le=100.0)
    relative_smog_concentration_factor: float
    is_safe_window: bool
    stage_label: str


class InversionRadarResponse(BaseModel):
    city: str
    current_hour: int
    current_minute: int
    current_pbl_height_meters: float
    current_trapping_index_pct: float
    current_stage: InversionStage
    current_stage_description: str
    is_convective_window_active_now: bool
    countdown_target_label: str
    countdown_seconds_remaining: int
    safe_window_interval: str
    recommended_action: str
    hourly_diurnal_curve: list[HourlyPBLSnapshot]
