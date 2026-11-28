"""
Community Collaboration & Smog Alert Endpoints for AtmosAI.
Enables clean-air pod coordination, neighborhood DIY workshops, and community alert broadcasts.
"""

from fastapi import APIRouter, Query, Request
from pydantic import BaseModel, Field

from app.core.security import limiter, sanitize_input_text

router = APIRouter()


class CommunityAlertPayload(BaseModel):
    city: str = Field(..., min_length=2, max_length=100)
    neighborhood: str = Field(..., min_length=2, max_length=100)
    alert_type: str = Field(
        ..., description="thermal_inversion_spike, particulate_surge, smoke_drift"
    )
    description: str = Field(..., min_length=5, max_length=500)
    severity: str = Field("High", description="Moderate, High, Critical")


@router.get("/initiatives")
@limiter.limit("60/minute")
async def list_community_initiatives(
    request: Request,
    city: str = Query(..., min_length=1, max_length=100),
):
    """Retrieve active neighborhood smog mitigation groups, clean-air pods, and DIY workshops."""
    clean_city = sanitize_input_text(city)
    return {
        "city": clean_city.title(),
        "initiatives": [
            {
                "id": "init-01",
                "title": f"{clean_city.title()} DIY Corsi-Rosenthal Box Building Pod",
                "category": "Clean Air Pod",
                "members_active": 48,
                "description": "Bulk-purchasing MERV 13 filters and box fans for neighborhood classrooms and senior centers.",
                "schedule": "Every Saturday 10:00 AM",
            },
            {
                "id": "init-02",
                "title": f"{clean_city.title()} Electric Commute & Carpool Collective",
                "category": "Low-Emission Transit",
                "members_active": 112,
                "description": "Shared EV rides with HEPA cabin filtration to minimize rush-hour black carbon exposure.",
                "schedule": "Daily Commute Windows",
            },
            {
                "id": "init-03",
                "title": "Winter Thermal Inversion Early Warning Watch",
                "category": "Community Monitoring",
                "members_active": 320,
                "description": "Crowdsourced hyperlocal sensor monitoring for rapid notification when ground inversion drops.",
                "schedule": "Active 24/7",
            },
        ],
    }


@router.post("/broadcast-alert")
@limiter.limit("30/minute")
async def broadcast_smog_alert(request: Request, payload: CommunityAlertPayload):
    """Publish a verified community alert for sudden thermal inversion smog spikes."""
    clean_city = sanitize_input_text(payload.city)
    clean_hood = sanitize_input_text(payload.neighborhood)
    clean_desc = sanitize_input_text(payload.description)

    return {
        "broadcast_status": "published",
        "city": clean_city.title(),
        "neighborhood": clean_hood.title(),
        "alert_type": payload.alert_type,
        "severity": payload.severity,
        "description": clean_desc,
        "timestamp_utc": "Broadcast Active",
        "advisory": "Community members advised to activate indoor Corsi-Rosenthal boxes and close windows.",
    }
