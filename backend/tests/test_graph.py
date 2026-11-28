"""
Unit tests for the LangGraph multi-agent workflow nodes.
Tests vulnerability assessment logic, routine optimization, IAQ hacks, and impact quantification.
"""
from app.agents.nodes.family_node import family_vulnerability_node
from app.agents.nodes.iaq_node import iaq_hacks_node
from app.agents.nodes.impact_node import impact_quantifier_node
from app.agents.nodes.routine_node import routine_optimizer_node


def test_family_vulnerability_node_detection():
    """Verify family node identifies infant and asthmatic vulnerabilities."""
    state = {
        "family_profile": {
            "housing_type": "apartment_low_floor",
            "has_air_purifier": False,
            "members": [
                {
                    "name": "Infant Joy",
                    "age_group": "infant",
                    "has_respiratory_condition": False,
                    "daily_outdoor_hours": 0.5
                },
                {
                    "name": "Elderly Dad",
                    "age_group": "senior",
                    "has_respiratory_condition": True,
                    "daily_outdoor_hours": 1.0
                }
            ]
        }
    }
    result = family_vulnerability_node(state)
    summary = result["vulnerability_summary"]
    assert summary["high_risk_members_count"] == 2
    assert summary["vulnerability_score"] >= 60.0
    assert any("pediatric" in w.lower() for w in summary["personalized_warnings"])
    assert any("asthma" in w.lower() for w in summary["personalized_warnings"])


def test_iaq_hacks_node_generation():
    """Verify IAQ hacks node returns Corsi-Rosenthal specifications."""
    state = {"family_profile": {"has_air_purifier": False}}
    result = iaq_hacks_node(state)
    hacks = result["iaq_hacks"]
    assert len(hacks) >= 2
    cr_box = next((h for h in hacks if "Corsi-Rosenthal" in h["title"]), None)
    assert cr_box is not None
    assert cr_box["cadr_estimate_m3h"] > 400
    assert len(cr_box["materials_needed"]) >= 3
    assert len(cr_box["step_by_step_instructions"]) >= 4


def test_routine_optimizer_node_windows():
    """Verify routine optimizer generates midday safe window."""
    state = {"location": "Delhi"}
    result = routine_optimizer_node(state)
    assert "ventilation_window" in result
    assert len(result["suggested_routines"]) >= 2


def test_impact_quantifier_node_math():
    """Verify impact quantifier node calculates averted particulate mass."""
    state = {
        "location": "Delhi",
        "aqi_report": {"pollutants": {"pm25": 220.0}},
        "family_profile": {"members": [{"name": "A"}, {"name": "B"}]}
    }
    result = impact_quantifier_node(state)
    assert "impact_metrics" in result
    metrics = result["impact_metrics"]["metrics"]
    assert metrics["pm25_averted_ug"] > 0
    assert metrics["cigarette_equivalents_averted"] > 0
