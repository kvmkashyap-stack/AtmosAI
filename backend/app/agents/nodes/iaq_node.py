"""
Indoor Air Quality (IAQ) Hacks Node.
Generates tailored, affordable hacks (DIY Corsi-Rosenthal boxes, sealing, plant efficacy).
"""

from typing import Any

from app.agents.state import AtmosGraphState
from app.schemas.common import EfficiencyRating, HackCategory
from app.schemas.hacks import IAQHack, SustainableAlternative


def iaq_hacks_node(state: AtmosGraphState) -> dict[str, Any]:
    """
    Synthesizes low-cost, physics-backed indoor air quality hacks and sustainable alternatives.
    """
    hacks: list[IAQHack] = [
        IAQHack(
            title="DIY Corsi-Rosenthal Box Air Cleaner",
            category=HackCategory.FILTRATION,
            estimated_cost_usd=40.0,
            estimated_setup_time_minutes=20,
            efficiency_rating=EfficiencyRating.VERY_HIGH,
            cadr_estimate_m3h=580.0,
            materials_needed=[
                "1x 20-inch standard box fan",
                "4x MERV 13 furnace filters (20x20 inches)",
                "1x Cardboard shroud cutout for fan perimeter",
                "Duct tape or masking tape",
            ],
            step_by_step_instructions=[
                "Assemble the 4 MERV 13 filters into a square cube with airflow arrows facing inward.",
                "Tape the cardboard shroud as the bottom floor to seal the lower face.",
                "Seat the box fan facing upward on top of the cube.",
                "Tape all joints and seams tightly to prevent unfiltered air leakage.",
                "Run continuously on low/medium speed in the bedroom or living room.",
            ],
            scientific_rationale=(
                "MERV 13 media uses electrostatically charged fibers to trap >85% of 0.3-1.0 um particles. "
                "The 4-filter geometric cube increases total surface area by 400%, slashing static pressure "
                "and achieving clean air delivery rates (CADR) rivaling $500 commercial HEPA units."
            ),
            safety_precautions=[
                "Use an ETL/UL listed box fan with thermal protection fuse."
            ],
        ),
        IAQHack(
            title="Thermal Smog Infiltration Edge Sealing",
            category=HackCategory.SEALING,
            estimated_cost_usd=6.0,
            estimated_setup_time_minutes=15,
            efficiency_rating=EfficiencyRating.HIGH,
            cadr_estimate_m3h=None,
            materials_needed=[
                "Self-adhesive silicone V-strip weatherstripping",
                "Under-door fabric draft stopper snake",
            ],
            step_by_step_instructions=[
                "Wipe clean window frames and thresholds of dust and grit.",
                "Affix silicone weatherstripping along perimeter window seams.",
                "Slide the draft stopper snugly beneath the entry door threshold.",
            ],
            scientific_rationale=(
                "Cuts involuntary outdoor particulate infiltration by 50-70% during nocturnal "
                "thermal inversion peaks when cold, dense smog naturally seeps through unsealed building gaps."
            ),
            safety_precautions=[],
        ),
    ]

    alternatives: list[SustainableAlternative] = [
        SustainableAlternative(
            current_practice="Single-occupant petrol/diesel commute in morning smog",
            recommended_alternative="Community carpooling or electric rapid transit with cabin filtration",
            estimated_emission_reduction_pct=60.0,
            lifestyle_impact="Saves commute fuel expense and reduces particulate inhalation by ~65%",
            health_benefit_summary="Avoids direct exposure to concentrated roadway elemental black carbon.",
        ),
        SustainableAlternative(
            current_practice="Unvented gas/biomass cooking and heating",
            recommended_alternative="Induction cooktop and clean electric heating",
            estimated_emission_reduction_pct=80.0,
            lifestyle_impact="Zero indoor combustion emissions",
            health_benefit_summary="Eliminates the #1 indoor trigger for pediatric asthma and chronic coughing.",
        ),
    ]

    return {
        "iaq_hacks": [h.model_dump() for h in hacks],
        "sustainable_alternatives": [a.model_dump() for a in alternatives],
    }
