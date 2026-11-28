"""
Family Vulnerability & Lifestyle Assessment Node.
Cross-references smog severity against vulnerable family members (infants, asthmatics, seniors).
"""

from typing import Any

from app.agents.state import AtmosGraphState


def family_vulnerability_node(state: AtmosGraphState) -> dict[str, Any]:
    """
    Evaluates physiological exposure risk based on:
    - Infant/child presence (developing lungs, high minute-ventilation)
    - Respiratory conditions (Asthma, COPD)
    - Cardiovascular vulnerabilities in seniors
    - Daily outdoor commute exposure
    """
    family = state.get("family_profile") or {}
    members: list[dict[str, Any]] = family.get("members", [])
    tool_traces = list(state.get("tool_executions", []))

    high_risk_count = 0
    warnings: list[str] = []
    base_score = 20.0

    for member in members:
        age_group = str(member.get("age_group", "adult")).lower()
        has_asthma = bool(member.get("has_respiratory_condition", False))
        commute = str(member.get("commute_mode", "public_transit")).lower()
        outdoor_hrs = float(member.get("daily_outdoor_hours", 1.0))
        is_high_risk_individual = False

        if age_group in ["infant", "child"]:
            is_high_risk_individual = True
            base_score += 25.0
            warnings.append(
                f"{member.get('name', 'Child')} (pediatric): Lungs still developing; alveolar surface area is highly susceptible to PM2.5."
            )

        if has_asthma:
            is_high_risk_individual = True
            base_score += 30.0
            warnings.append(
                f"{member.get('name', 'Family member')} (asthma): Inhaled fine particulates provoke bronchial hyper-reactivity; keep rescue inhalers accessible."
            )

        if age_group == "senior":
            is_high_risk_individual = True
            base_score += 20.0
            warnings.append(
                f"{member.get('name', 'Senior')} (elderly): Micro-vascular strain from PM2.5 requires continuous HEPA indoor filtration."
            )

        if is_high_risk_individual:
            high_risk_count += 1

        if commute in ["walking", "cycling", "motorcycle"] and outdoor_hrs > 0.5:
            base_score += 15.0
            warnings.append(
                f"Outdoor commute for {member.get('name', 'member')} involves direct inhalation of unfiltered roadway black carbon."
            )

    has_purifier = bool(family.get("has_air_purifier", False))
    if not has_purifier:
        base_score += 20.0
        warnings.append(
            "No active mechanical air purifier reported; indoor air will equilibrate to ~70% of outdoor smog."
        )

    vulnerability_index = min(100.0, base_score)
    primary_pathway = (
        "Commute Inhalation"
        if high_risk_count == 0
        else "Pediatric & Respiratory Infiltration"
    )

    vulnerability_summary = {
        "vulnerability_score": round(vulnerability_index, 1),
        "high_risk_members_count": high_risk_count,
        "primary_exposure_pathway": primary_pathway,
        "personalized_warnings": warnings,
    }

    tool_traces.append(
        {
            "tool_name": "assess_family_vulnerability",
            "inputs": {"members_evaluated": len(members), "has_purifier": has_purifier},
            "output_summary": f"Vulnerability Score: {vulnerability_summary['vulnerability_score']}/100, High-Risk Members: {high_risk_count}, Pathway: {primary_pathway}",
            "status": "success",
            "source": "deterministic_epidemiological_model",
        }
    )

    return {
        "vulnerability_summary": vulnerability_summary,
        "tool_executions": tool_traces,
    }
