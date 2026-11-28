"""
Service for Diurnal Thermal Inversion Radar & Convective Window Countdown.
Models solar irradiance driven boundary layer expansion and cold air trapping.
"""

import math
from datetime import datetime

from app.schemas.inversion_radar import (
    HourlyPBLSnapshot,
    InversionRadarResponse,
    InversionStage,
)


class InversionRadarService:
    """Calculates diurnal planetary boundary layer flux and countdown timers."""

    WINDOW_START_HOUR = 13
    WINDOW_START_MINUTE = 0
    WINDOW_END_HOUR = 15
    WINDOW_END_MINUTE = 30

    @staticmethod
    def _compute_pbl_height(hour_float: float) -> float:
        """
        Diurnal PBL height model based on boundary-layer meteorology.
        Nighttime nocturnal minimum: ~160m (strong radiation inversion).
        Daytime solar peak: ~1050m (convective mixing breaking the inversion).
        """
        # Solar heating begins ~06:30, peaks ~14:00, collapses ~18:00
        if 6.5 <= hour_float <= 18.0:
            solar_phase = (hour_float - 6.5) / 11.5  # 0 to 1
            expansion = math.sin(math.pi * solar_phase) ** 1.3
            height = 160.0 + (920.0 * max(0.0, expansion))
        else:
            # Nocturnal radiative cooling collapse
            height = 160.0
        return round(height, 1)

    def generate_radar(
        self, city: str, current_time: datetime | None = None
    ) -> InversionRadarResponse:
        now = current_time or datetime.now()
        current_hour = now.hour
        current_minute = now.minute
        hour_float = current_hour + (current_minute / 60.0)

        current_pbl = self._compute_pbl_height(hour_float)

        # Trapping index: 100% when PBL is at minimum (160m), 0% when well-mixed (>1000m)
        trapping_pct = round(
            max(0.0, min(100.0, ((1050.0 - current_pbl) / (1050.0 - 160.0)) * 100.0)), 1
        )

        # Stage categorization
        if 13.0 <= hour_float <= 15.5:
            stage = InversionStage.CONVECTIVE_WINDOW_OPEN
            desc = "Peak solar convection active. Atmospheric boundary layer expanded to ~900m+. Safe for rapid filtered cross-ventilation."
            is_active_now = True
            countdown_label = "Convective Window Closes In"
            seconds_remaining = int(
                ((15 * 60 + 30) - (current_hour * 60 + current_minute)) * 60
            )
            action = "Open windows for 10-15 minutes of cross-ventilation now. Flush indoor CO2 before inversion resets."
        elif 9.0 <= hour_float < 13.0:
            stage = InversionStage.MORNING_BREAKUP
            desc = "Morning surface heating initiating boundary layer breakup. Smog starting to disperse vertically."
            is_active_now = False
            countdown_label = "Solar Safe Window Opens In"
            seconds_remaining = int(
                ((13 * 60) - (current_hour * 60 + current_minute)) * 60
            )
            action = "Keep windows sealed. Wait for peak solar heating at 13:00 before cross-ventilating."
        elif 15.5 < hour_float <= 18.5:
            stage = InversionStage.EVENING_COLLAPSE
            desc = "Solar flux waning. Planetary boundary layer rapidly descending, locking evening traffic emissions near ground."
            is_active_now = False
            countdown_label = "Next Daylight Window In"
            # Until tomorrow 13:00
            minutes_to_midnight = (24 * 60) - (current_hour * 60 + current_minute)
            seconds_remaining = int((minutes_to_midnight + (13 * 60)) * 60)
            action = "Seal all window perimeters immediately before nocturnal temperature inversion fully locks."
        else:
            stage = InversionStage.NOCTURNAL_TRAP
            desc = "Severe radiation inversion lid locked. Surface radiative cooling trapping toxic particulates at breathing level."
            is_active_now = False
            countdown_label = "Solar Safe Window Opens In"
            if current_hour < 13:
                seconds_remaining = int(
                    ((13 * 60) - (current_hour * 60 + current_minute)) * 60
                )
            else:
                minutes_to_midnight = (24 * 60) - (current_hour * 60 + current_minute)
                seconds_remaining = int((minutes_to_midnight + (13 * 60)) * 60)
            action = "STRICT SEAL: Do not open windows or exercise outdoors. Run indoor air purifiers on high."

        # Generate 24-hour diurnal curve
        hourly_curve: list[HourlyPBLSnapshot] = []
        for hr in range(24):
            pbl = self._compute_pbl_height(float(hr))
            trap = round(
                max(0.0, min(100.0, ((1050.0 - pbl) / (1050.0 - 160.0)) * 100.0)), 1
            )
            is_safe = 13 <= hr <= 15
            smog_factor = round(pbl / 500.0, 2)  # Relative dilution capacity

            if is_safe:
                stg_label = "Solar Window Safe"
            elif hr < 9 or hr >= 19:
                stg_label = "Inversion Lid Locked"
            elif 9 <= hr < 13:
                stg_label = "Morning Transition"
            else:
                stg_label = "Evening Re-Inversion"

            hourly_curve.append(
                HourlyPBLSnapshot(
                    hour=hr,
                    pbl_height_meters=pbl,
                    trapping_index_pct=trap,
                    relative_smog_concentration_factor=smog_factor,
                    is_safe_window=is_safe,
                    stage_label=stg_label,
                )
            )

        return InversionRadarResponse(
            city=city.title(),
            current_hour=current_hour,
            current_minute=current_minute,
            current_pbl_height_meters=current_pbl,
            current_trapping_index_pct=trapping_pct,
            current_stage=stage,
            current_stage_description=desc,
            is_convective_window_active_now=is_active_now,
            countdown_target_label=countdown_label,
            countdown_seconds_remaining=max(0, seconds_remaining),
            safe_window_interval="13:00 - 15:30",
            recommended_action=action,
            hourly_diurnal_curve=hourly_curve,
        )


inversion_radar_service = InversionRadarService()
