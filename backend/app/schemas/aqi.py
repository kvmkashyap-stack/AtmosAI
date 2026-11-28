"""
Pydantic Schemas for Air Quality & Winter Smog Dynamics.
Captures live pollutants, thermal inversion physics, and ventilation time windows.
No hardcoded readings - models dynamic API or physics engine telemetry.
"""

from pydantic import BaseModel, Field

from app.schemas.common import AQICategory, InversionRiskLevel


class PollutantsBreakdown(BaseModel):
    pm25: float = Field(
        ..., ge=0.0, description="Fine particulate matter (PM2.5) in ug/m3"
    )
    pm10: float = Field(
        ..., ge=0.0, description="Coarse particulate matter (PM10) in ug/m3"
    )
    no2: float | None = Field(
        None, ge=0.0, description="Nitrogen dioxide in ppb or ug/m3"
    )
    so2: float | None = Field(
        None, ge=0.0, description="Sulfur dioxide in ppb or ug/m3"
    )
    co: float | None = Field(
        None, ge=0.0, description="Carbon monoxide in ppm or mg/m3"
    )
    o3: float | None = Field(
        None, ge=0.0, description="Ground level ozone in ppb or ug/m3"
    )


class WeatherSnapshot(BaseModel):
    temperature_celsius: float = Field(..., description="Ambient surface temperature")
    relative_humidity_percentage: float = Field(
        ..., ge=0.0, le=100.0, description="Humidity percentage"
    )
    wind_speed_kmh: float = Field(..., ge=0.0, description="Wind speed in km/h")
    wind_direction_degrees: float | None = Field(None, ge=0.0, le=360.0)
    boundary_layer_height_meters: float | None = Field(
        None,
        ge=0.0,
        description="Atmospheric boundary layer height (critical for inversion trapping)",
    )


class ThermalInversionStatus(BaseModel):
    is_active: bool = Field(
        ...,
        description="Whether a temperature inversion is trapping pollutants near ground level",
    )
    inversion_layer_strength: InversionRiskLevel = Field(
        ..., description="Intensity of the cold air cap trapping smog"
    )
    estimated_lifting_time: str | None = Field(
        None, description="Projected time when solar heating breaks the inversion layer"
    )
    meteorological_cause: str = Field(
        ..., description="Scientific cause (e.g., radiative cooling, cold air drainage)"
    )


class AQIReportResponse(BaseModel):
    city: str = Field(..., description="Resolved location name")
    latitude: float | None = Field(None, ge=-90.0, le=90.0)
    longitude: float | None = Field(None, ge=-180.0, le=180.0)
    aqi: int = Field(..., ge=0, description="Calculated standard AQI")
    category: AQICategory = Field(..., description="Qualitative health tier")
    primary_pollutant: str = Field(
        default="PM2.5", description="Primary driving pollutant"
    )
    pollutants: PollutantsBreakdown
    weather: WeatherSnapshot | None = None
    thermal_inversion: ThermalInversionStatus
    health_recommendation: str = Field(
        ..., description="General health advice for current outdoor conditions"
    )
    timestamp_utc: str = Field(..., description="ISO 8601 observation timestamp")
    data_source: str = Field(
        ..., description="Origin sensor network or physics modeling engine"
    )


class SafeWindow(BaseModel):
    start_time: str = Field(
        ..., description="Optimal window start time (e.g., '13:00')"
    )
    end_time: str = Field(..., description="Optimal window end time (e.g., '15:30')")
    projected_aqi: int = Field(..., ge=0, description="Expected AQI during this time")
    ventilation_type: str = Field(
        ..., description="Cross-ventilation, filtered trickle, or purge"
    )
    rationale: str = Field(
        ...,
        description="Why this window is safest (e.g., peak solar irradiance dispersing inversion)",
    )


class VentilationWindowResponse(BaseModel):
    city: str
    current_time: str
    optimal_window: SafeWindow | None = None
    is_ventilation_recommended_today: bool = Field(
        ..., description="Whether outdoor air is safe enough to open windows at all"
    )
    danger_hours: list[str] = Field(
        default_factory=list,
        description="Peak thermal inversion hours when windows and doors must remain strictly sealed",
    )
    protective_advisory: str
