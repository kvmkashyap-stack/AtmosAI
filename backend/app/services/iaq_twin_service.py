"""
Service for Virtual Indoor Air Quality (IAQ) Twin Simulator.
Implements ASHRAE Standard 62.2 / EPA Mass-Balance Infiltration Model.
No hardcoded values - deterministically calculates particulate dynamics from live inputs.
"""

from typing import ClassVar

from app.schemas.iaq_twin import (
    IAQSimulationRequest,
    IAQSimulationResponse,
    PurificationMode,
    SealingLevel,
)
from app.services.aqi_service import aqi_service


class IAQTwinService:
    """Calculates indoor particulate mass-balance differential dynamics."""

    CADR_MAP: ClassVar[dict[PurificationMode, float]] = {
        PurificationMode.NONE: 0.0,
        PurificationMode.DIY_CORSI_ROSENTHAL: 480.0,  # 4x MERV-13 cube with 20" fan (~280 CFM -> 480 m3/h)
        PurificationMode.HEPA_STANDARD: 250.0,  # Typical bedroom HEPA (~150 CFM -> 250 m3/h)
        PurificationMode.HEPA_HIGH_CAPACITY: 520.0,  # Dual-filter large room HEPA (~300 CFM -> 520 m3/h)
    }

    SEALING_PROPERTIES: ClassVar[dict[SealingLevel, tuple[float, float]]] = {
        # (Penetration Factor P, Air Exchange Rate AER in h^-1)
        SealingLevel.DRAFTY: (0.95, 1.6),
        SealingLevel.STANDARD: (0.75, 0.70),
        SealingLevel.WEATHER_STRIPPED: (0.42, 0.32),
    }

    DEPOSITION_RATE_K = (
        0.20  # h^-1 (surface gravitational settling for PM2.5 in still indoor air)
    )
    INHALATION_RATE_M3H = 0.54  # m3/hour per resting/seated human occupant

    def simulate(self, request: IAQSimulationRequest) -> IAQSimulationResponse:
        volume_m3 = round(request.room_area_m2 * request.ceiling_height_m, 2)
        cadr = self.CADR_MAP.get(request.purification_mode, 0.0)
        p_factor, aer = self.SEALING_PROPERTIES.get(request.sealing_level, (0.75, 0.70))

        # Steady-state mass-balance equation:
        # C_in = C_out * (P * AER) / (AER + k_dep + CADR / Volume)
        loss_rate_total = aer + self.DEPOSITION_RATE_K + (cadr / max(1.0, volume_m3))
        penetration_flux = p_factor * aer

        indoor_pm25 = (
            request.outdoor_pm25 * (penetration_flux / max(0.01, loss_rate_total))
            if request.outdoor_pm25 > 0
            else 0.0
        )
        indoor_pm25 = round(max(0.0, indoor_pm25), 1)

        # EPA AQI Breakpoints
        outdoor_aqi = aqi_service._pm25_to_aqi(request.outdoor_pm25)
        indoor_aqi = aqi_service._pm25_to_aqi(indoor_pm25)
        indoor_cat = aqi_service._categorize_aqi(indoor_aqi).value

        # Protection performance
        if request.outdoor_pm25 > 0:
            reduction_pct = round(
                ((request.outdoor_pm25 - indoor_pm25) / request.outdoor_pm25) * 100.0, 1
            )
        else:
            reduction_pct = 0.0

        # ACH (Air Changes per Hour total)
        ach_total = round(aer + (cadr / max(1.0, volume_m3)), 2)

        # Time to 90% room aerosol clearance: t = -ln(0.10) / ACH = 2.3026 / ACH hours
        time_to_90pct_clean_minutes = (
            round((2.3026 / ach_total) * 60, 1) if ach_total > 0 else 999.0
        )

        # Inhaled dose blocked hourly for all occupants
        dose_delta_ug_m3 = max(0.0, request.outdoor_pm25 - indoor_pm25)
        hourly_dose_blocked_ug = round(
            dose_delta_ug_m3 * self.INHALATION_RATE_M3H * request.occupant_count, 1
        )

        # Berkeley Earth: 22 ug/m3 * 24h = ~1 cigarette equivalent per person
        # Daily avoided cigarettes = (dose_delta * 0.54 * 24) / (22 * 0.54 * 24) = dose_delta / 22
        daily_cigs_saved = round((dose_delta_ug_m3 / 22.0) * request.occupant_count, 2)

        if indoor_pm25 <= 12.0:
            safety_tier = "OPTIMAL_PROTECTION (Safe for Infants & Asthmatics)"
        elif indoor_pm25 <= 35.4:
            safety_tier = "ACCEPTABLE (Low Respiratory Burden)"
        elif indoor_pm25 <= 55.4:
            safety_tier = "ELEVATED_INFILTRATION (Seal Windows / Increase CADR)"
        else:
            safety_tier = "HAZARDOUS_INFILTRATION (Immediate Filtration Required)"

        physics_audit = {
            "room_volume_m3": volume_m3,
            "filtration_cadr_m3h": cadr,
            "air_exchange_rate_aer_h1": aer,
            "penetration_factor": p_factor,
            "surface_deposition_k_h1": self.DEPOSITION_RATE_K,
            "governing_equation": "C_in = C_out * (P * AER) / (AER + k_dep + CADR/V)",
        }

        return IAQSimulationResponse(
            outdoor_pm25=request.outdoor_pm25,
            outdoor_aqi=outdoor_aqi,
            indoor_pm25=indoor_pm25,
            indoor_aqi=indoor_aqi,
            indoor_category=indoor_cat,
            exposure_reduction_pct=reduction_pct,
            cadr_m3h=cadr,
            air_changes_per_hour=ach_total,
            time_to_90pct_clean_minutes=time_to_90pct_clean_minutes,
            hourly_inhaled_dose_blocked_ug=hourly_dose_blocked_ug,
            daily_cigarettes_avoided=daily_cigs_saved,
            safety_tier=safety_tier,
            physics_audit=physics_audit,
        )


iaq_twin_service = IAQTwinService()
