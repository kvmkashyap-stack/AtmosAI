"""
Direct Impact Quantification Service for AtmosAI.
Scientific & Mathematical Models:
1. Pulmonary Inhalation Math:
   PM2.5 mass inhaled (ug) = Concentration (ug/m3) * Ventilation Rate (m3/h) * Exposure Duration (h) * (1 - Filter_Efficiency)
2. Berkeley Earth Cigarette Equivalence Model (Muller & Rohde, 2015):
   1 cigarette/day equivalent ~ 22 ug/m3 PM2.5 24-hour mean exposure (~343 ug inhaled mass).
3. Carbon Mitigation Model:
   Transit shift and clean heating/cooking emission factors derived from IPCC & EPA standards.
"""

from typing import ClassVar

from app.schemas.common import CommuteMode, CookingFuel
from app.schemas.impact import (
    CommunityImpactAggregate,
    ImpactCalculationRequest,
    ImpactCalculationResponse,
    ImpactMetrics,
)


class ImpactCalculationService:
    """Scientific quantification engine for personal, family, and community impact."""

    # Physiological mean resting/light activity breathing rates (m3/hour)
    VENTILATION_RATE_INDOOR = 0.55  # Sedentary/office/sleep
    VENTILATION_RATE_COMMUTE = 1.25  # Walking/cycling/transit movement

    # Berkeley Earth conversion factor: micrograms of PM2.5 inhaled equivalent to 1 smoked cigarette
    PM25_UG_PER_CIGARETTE = 343.2

    # Transport emission factors (kg CO2 per typical 15 km round-trip daily commute)
    TRANSIT_CO2_FACTORS_KG_PER_DAY: ClassVar[dict[CommuteMode, float]] = {
        CommuteMode.PETROL_DIESEL_CAR: 3.15,
        CommuteMode.MOTORCYCLE: 1.35,
        CommuteMode.PUBLIC_TRANSIT: 0.75,
        CommuteMode.ELECTRIC_VEHICLE: 0.60,
        CommuteMode.CYCLING: 0.0,
        CommuteMode.WALKING: 0.0,
        CommuteMode.WORK_FROM_HOME: 0.0,
    }

    # Daily cooking & heating emissions (kg CO2 per household per day)
    COOKING_CO2_FACTORS_KG_PER_DAY: ClassVar[dict[CookingFuel, float]] = {
        CookingFuel.BIOMASS_WOOD: 5.80,
        CookingFuel.LPG: 1.95,
        CookingFuel.PIPED_NATURAL_GAS: 1.70,
        CookingFuel.ELECTRIC: 0.85,
        CookingFuel.INDUCTION: 0.55,
    }

    @classmethod
    def calculate_impact(
        cls, request: ImpactCalculationRequest
    ) -> ImpactCalculationResponse:
        """
        Calculates personal and household exposure averted, cigarette equivalents,
        and CO2 mitigation based on rigorous atmospheric and physiological formulas.
        """
        outdoor_pm25 = max(0.0, request.current_pm25_ugm3)
        protected_hours = min(24.0, max(0.0, request.hours_protected_indoors))
        unprotected_hours = max(0.0, 24.0 - protected_hours)
        filter_eff = min(0.99, max(0.0, request.indoor_filtration_efficiency))

        # 1. Baseline Inhalation (if no protective indoors routine or filtration is applied)
        baseline_indoor_pm25 = (
            outdoor_pm25 * 0.70
        )  # Standard unsealed building infiltration factor (70%)
        baseline_indoor_inhaled = (
            baseline_indoor_pm25 * cls.VENTILATION_RATE_INDOOR * protected_hours
        )
        baseline_outdoor_inhaled = (
            outdoor_pm25 * cls.VENTILATION_RATE_COMMUTE * unprotected_hours
        )
        total_baseline_ug = baseline_indoor_inhaled + baseline_outdoor_inhaled

        # 2. Inhalation with Protections (IAQ Hacks, Corsi-Rosenthal / HEPA filtration, low-exposure commute)
        protected_indoor_pm25 = baseline_indoor_pm25 * (1.0 - filter_eff)
        protected_indoor_inhaled = (
            protected_indoor_pm25 * cls.VENTILATION_RATE_INDOOR * protected_hours
        )
        # Reduced commute exposure if sustainable/sheltered transit adopted
        exposure_multiplier = 0.50 if request.sustainable_commute_adopted else 1.0
        protected_outdoor_inhaled = (
            outdoor_pm25
            * cls.VENTILATION_RATE_COMMUTE
            * unprotected_hours
            * exposure_multiplier
        )
        total_with_actions_ug = protected_indoor_inhaled + protected_outdoor_inhaled

        # Net PM2.5 averted
        pm25_averted_ug = max(0.0, total_baseline_ug - total_with_actions_ug)

        # Family-wide scaling
        members_count = max(1, request.family_members_count)
        total_family_averted_ug = pm25_averted_ug * members_count

        # Cigarette equivalence avoided
        cigarettes_averted = round(pm25_averted_ug / cls.PM25_UG_PER_CIGARETTE, 2)

        # 3. CO2 Reduction Calculations
        current_transit_co2 = cls.TRANSIT_CO2_FACTORS_KG_PER_DAY.get(
            request.daily_commute_mode, 1.5
        )
        new_transit_co2 = (
            cls.TRANSIT_CO2_FACTORS_KG_PER_DAY.get(
                request.sustainable_commute_adopted, current_transit_co2
            )
            if request.sustainable_commute_adopted
            else current_transit_co2
        )
        transit_savings_co2 = max(0.0, current_transit_co2 - new_transit_co2)

        current_cook_co2 = cls.COOKING_CO2_FACTORS_KG_PER_DAY.get(
            request.cooking_fuel_current, 1.95
        )
        new_cook_co2 = (
            cls.COOKING_CO2_FACTORS_KG_PER_DAY.get(
                request.cooking_fuel_shift, current_cook_co2
            )
            if request.cooking_fuel_shift
            else current_cook_co2
        )
        cooking_savings_co2 = max(0.0, current_cook_co2 - new_cook_co2)

        daily_total_co2_saved = round(transit_savings_co2 + cooking_savings_co2, 2)

        metrics = ImpactMetrics(
            pm25_inhaled_baseline_ug=round(total_baseline_ug, 2),
            pm25_inhaled_with_actions_ug=round(total_with_actions_ug, 2),
            pm25_averted_ug=round(pm25_averted_ug, 2),
            cigarette_equivalents_averted=cigarettes_averted,
            daily_co2_reduction_kg=daily_total_co2_saved,
        )

        # Scientific narrative synthesis
        methodology = (
            f"Calculated using physiological pulmonary tidal volumes ({cls.VENTILATION_RATE_INDOOR} m3/h indoor resting, "
            f"{cls.VENTILATION_RATE_COMMUTE} m3/h active commute) coupled with the Berkeley Earth air pollution conversion "
            f"standard (~{cls.PM25_UG_PER_CIGARETTE:.1f} ug inhaled PM2.5 per cigarette equivalent)."
        )

        family_narrative = (
            f"By filtering indoor air with {filter_eff * 100:.0f}% efficiency over {protected_hours:.1f} hours, "
            f"each family member avoided inhaling {pm25_averted_ug:.1f} ug of toxic fine particulates today—the toxicological "
            f"equivalent of avoiding {cigarettes_averted} smoked cigarettes per person. "
            f"Across your {members_count} family member(s), a total of {total_family_averted_ug / 1000:.2f} mg of PM2.5 was kept out of lungs."
        )

        monthly_projection = (
            f"If sustained over a 30-day severe winter smog season, your household will prevent "
            f"{(total_family_averted_ug * 30) / 1000:.1f} mg of PM2.5 inhalation, avoid the equivalent of "
            f"{cigarettes_averted * 30 * members_count:.0f} cigarettes of lung damage, and eliminate "
            f"{daily_total_co2_saved * 30:.1f} kg of carbon emissions."
        )

        return ImpactCalculationResponse(
            metrics=metrics,
            scientific_methodology=methodology,
            family_wide_benefit_summary=family_narrative,
            monthly_projected_savings_summary=monthly_projection,
        )

    @classmethod
    def aggregate_community_impact(
        cls,
        community_name: str,
        household_count: int,
        mean_pm25_averted_ug: float,
        mean_co2_saved_kg: float,
    ) -> CommunityImpactAggregate:
        """Scales household impact metrics to neighborhood/community pods."""
        total_pm25_grams = round(
            (mean_pm25_averted_ug * household_count) / 1_000_000.0, 4
        )
        total_cigarettes = round(
            (mean_pm25_averted_ug / cls.PM25_UG_PER_CIGARETTE) * household_count, 1
        )
        total_co2_tons = round((mean_co2_saved_kg * household_count * 30) / 1000.0, 3)

        return CommunityImpactAggregate(
            community_name=community_name,
            active_households_count=household_count,
            total_pm25_averted_grams=total_pm25_grams,
            total_cigarette_equivalents_averted=total_cigarettes,
            total_co2_saved_metric_tons=total_co2_tons,
            most_effective_hack="DIY Corsi-Rosenthal Filtration Pods + Carpool Shift",
        )


impact_service = ImpactCalculationService()
