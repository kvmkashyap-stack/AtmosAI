"""
Google Gemini GenAI Service for AtmosAI.
Integrates Google Gemini 2.5 Flash via langchain-google-genai.
Capabilities:
1. Multi-turn conversational state tracking with friendly, natural dialogue.
2. Grounded reasoning based on live WAQI telemetry & diurnal inversion physics.
3. Precise intent scoping: warm conversational greetings vs deep actionable answers.
4. Token-by-token streaming via Server-Sent Events (SSE).
"""

import asyncio
import json
from collections.abc import AsyncGenerator
from typing import Any

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI

from app.config import settings
from app.schemas.assistant import AssistantRequest, AssistantResponse
from app.schemas.common import EfficiencyRating, HackCategory
from app.schemas.hacks import IAQHack, SustainableAlternative


class GeminiService:
    """Manages Google Gemini API interactions with conversational state & live grounding."""

    SYSTEM_PROMPT = """You are AtmosAI, an elite, friendly, and scientifically grounded atmospheric defense assistant (built with the speed, clarity, and precision of Antigravity).

Core Directives:
1. CONVERSATIONAL STATE & GREETINGS:
   - If the user sends a casual greeting ("hi", "hello", "hey", "how are you", "good morning", "yo", etc.):
     Respond warmly, casually, and politely. State the live air quality for their active location in one clear sentence, and invite them to ask specific questions about safe window times, family protection, DIY air purifiers, or emission reductions. DO NOT output a massive unsolicited 5-section emergency protocol when someone just says hello!
   - Maintain multi-turn conversational context naturally.

2. ACCURACY TO REAL LIVE WAQI DATA:
   - Ground your advice strictly in the live sensor readings provided in the Environmental Context.
   - If the active location has CLEAN air (AQI <= 50, e.g. Honolulu, Sydney, New York): Celebrate their clean air! Tell them outdoor air is fresh and healthy, no smog precautions are needed, and they can freely open windows and exercise outside.
   - If the active location has UNHEALTHY / HAZARDOUS smog (AQI > 100, e.g. Delhi, Lahore): Explain the diurnal radiative inversion lid in plain terms, advise keeping windows sealed outside the solar convective window (13:00 - 15:30), and recommend N95 respirators and indoor filtration.

3. SPECIFICITY & FOCUS:
   - When the user asks a specific question (e.g., "when to open windows?", "my toddler has asthma", "how to build a Corsi-Rosenthal filter?"): Answer their specific question directly, thoroughly, and concisely with verified physics and actionable steps.

4. TONE:
   - Intelligent, sharp, empathetic, helpful, and scientifically precise. Zero fluff, zero generic disclaimers.
"""

    def __init__(self, api_key: str | None = None):
        self.api_key = api_key or settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL or "gemini-2.5-flash"
        self._llm: ChatGoogleGenerativeAI | None = None

        if self.api_key:
            try:
                self._llm = ChatGoogleGenerativeAI(
                    model=self.model_name,
                    google_api_key=self.api_key,
                    temperature=0.4,
                    convert_system_message_to_human=True,
                )
            except Exception:
                self._llm = None

    def _build_messages(
        self, request: AssistantRequest, context_data: dict[str, Any] | None = None
    ) -> list[Any]:
        """Constructs multi-turn conversational message history for Gemini."""
        messages: list[Any] = [SystemMessage(content=self.SYSTEM_PROMPT)]

        # Append prior conversation turns for natural context retention
        for prev in request.conversation_history[-6:]:
            if prev.role == "user":
                messages.append(HumanMessage(content=prev.content))
            elif prev.role == "assistant":
                messages.append(AIMessage(content=prev.content))

        # Build current prompt payload with live telemetry context
        loc = request.location_override or (
            request.family_profile.location if request.family_profile else "Delhi"
        )

        telemetry_summary = ""
        if context_data and context_data.get("aqi_report"):
            aqi_rep = context_data["aqi_report"]
            telemetry_summary = (
                f"\n[LIVE GROUND TELEMETRY FOR {loc.upper()}]:\n"
                f"- AQI: {aqi_rep.get('aqi')} ({aqi_rep.get('category')})\n"
                f"- Primary Pollutant: {aqi_rep.get('primary_pollutant')}\n"
                f"- PM2.5: {aqi_rep.get('pollutants', {}).get('pm25')} µg/m³\n"
                f"- Thermal Inversion Active: {aqi_rep.get('thermal_inversion', {}).get('is_active')}\n"
                f"- Station: {aqi_rep.get('city')}\n"
            )

        current_prompt = (
            f"User Location: {loc}\n{telemetry_summary}\nUser Message: {request.query}"
        )
        messages.append(HumanMessage(content=current_prompt))
        return messages

    async def generate_response(
        self,
        request: AssistantRequest,
        context_data: dict[str, Any] | None = None,
    ) -> AssistantResponse:
        """
        Generate structured clean-air guidance for the user.
        Uses live Google Gemini 2.5 Flash, with automatic failover to the deterministic synthesis engine.
        """
        if self.api_key:
            messages = self._build_messages(request, context_data)
            try:
                llm = ChatGoogleGenerativeAI(
                    model=self.model_name,
                    google_api_key=self.api_key,
                    temperature=0.4,
                    convert_system_message_to_human=True,
                    max_retries=0,
                    timeout=10.0,
                )
                response = await llm.ainvoke(messages)
                content = (
                    response.content
                    if isinstance(response.content, str)
                    else str(response.content)
                )
                return self._parse_to_schema(content, request, context_data)
            except Exception as exc:
                print(f"Gemini API invocation notice (using synthesis engine): {exc}")

        return self._generate_fallback_response(request, context_data)

    async def stream_tokens(
        self,
        request: AssistantRequest,
        context_data: dict[str, Any] | None = None,
    ) -> AsyncGenerator[str, None]:
        """
        Stream response tokens asynchronously for fast Server-Sent Events (SSE).
        """
        if self.api_key:
            messages = self._build_messages(request, context_data)
            try:
                llm = ChatGoogleGenerativeAI(
                    model=self.model_name,
                    google_api_key=self.api_key,
                    temperature=0.4,
                    convert_system_message_to_human=True,
                    max_retries=0,
                    timeout=10.0,
                )
                async for chunk in llm.astream(messages):
                    token = (
                        chunk.content
                        if isinstance(chunk.content, str)
                        else str(chunk.content)
                    )
                    if token:
                        yield f"data: {json.dumps({'type': 'token', 'text': token})}\n\n"
                yield 'data: {"type": "done"}\n\n'
                return
            except Exception:
                pass

        # Fallback streaming
        fallback_res = self._generate_fallback_response(request, context_data)
        words = fallback_res.answer.split(" ")
        for word in words:
            yield f"data: {json.dumps({'type': 'token', 'text': word + ' '})}\n\n"
            await asyncio.sleep(0.02)
        yield 'data: {"type": "done"}\n\n'

    def _generate_fallback_response(
        self,
        request: AssistantRequest,
        context_data: dict[str, Any] | None = None,
    ) -> AssistantResponse:
        """
        Dynamic fallback reasoning engine.
        Distinguishes greetings, clean air locations, and specific smog inquiries.
        """
        loc = request.location_override or (
            request.family_profile.location if request.family_profile else "Delhi"
        )

        aqi_data = (context_data or {}).get("aqi_report") or {}
        aqi_val = int(aqi_data.get("aqi", 150))
        category = str(aqi_data.get("category", "Moderate"))
        station = str(aqi_data.get("city", loc))

        category_str = category.value if hasattr(category, "value") else str(category)

        q_clean = request.query.strip().lower()
        greetings = [
            "hi",
            "hello",
            "hey",
            "good morning",
            "good evening",
            "howdy",
            "yo",
            "sup",
        ]
        is_greeting = any(
            q_clean == g or q_clean.startswith((g + " ", g + "!", g + ","))
            for g in greetings
        )

        # 1. Greeting Case: Friendly and short, does NOT dump full emergency protocol
        if is_greeting:
            if aqi_val <= 50:
                answer = (
                    f"Hello! I'm **AtmosAI**, your atmospheric defense assistant. "
                    f"Currently in **{loc}** (station: {station}), the air quality is **Good (AQI {aqi_val})**! "
                    f"The atmosphere is clean and fresh right now—great for outdoor activities and natural ventilation.\n\n"
                    f"How can I help you today? You can ask me about safe window timing, DIY air purifiers, or daily routines."
                )
            else:
                answer = (
                    f"Hello! I'm **AtmosAI**, your atmospheric defense assistant. "
                    f"I'm currently tracking live ground telemetry in **{loc}**, where the air is **{category_str} (AQI {aqi_val})**. "
                    f"How can I assist you and your family today? Feel free to ask about safe ventilation windows, protecting sensitive family members, or building low-cost DIY air purifiers."
                )
            return AssistantResponse(
                answer=answer,
                location_analyzed=loc,
            )

        # 2. Clean Air City Case (e.g. Honolulu, Sydney)
        if aqi_val <= 50:
            answer = (
                f"### Air Quality Report for {loc}\n\n"
                f"Great news! Ground monitoring at **{station}** indicates an AQI of **{aqi_val} ({category_str})**.\n\n"
                f"- **Outdoor Safety:** Atmospheric conditions are clear and safe for children, seniors, and outdoor workouts.\n"
                f"- **Ventilation:** There is no hazardous thermal inversion trapping ground pollutants. You can freely open windows for natural cross-ventilation.\n"
                f"- **Precaution:** No special filtration or masks required today."
            )
            return AssistantResponse(
                answer=answer,
                location_analyzed=loc,
            )

        # 3. Smog / Specific Inquiry Case
        is_window_q = any(
            w in q_clean for w in ["window", "ventilate", "ventilation", "open"]
        )
        is_diy_q = any(
            w in q_clean
            for w in [
                "diy",
                "corsi",
                "rosenthal",
                "filter",
                "box fan",
                "purifier",
                "build",
            ]
        )
        is_vulnerable_q = any(
            w in q_clean
            for w in [
                "infant",
                "baby",
                "child",
                "grandm",
                "asthma",
                "elderly",
                "senior",
                "vulnerab",
                "family",
                "heart",
                "protocol",
            ]
        )

        if is_window_q:
            answer = (
                f"### Safe Ventilation Window Advisory for {loc} (AQI {aqi_val})\n\n"
                f"Due to nocturnal radiative cooling, ground emissions are currently trapped near street level.\n\n"
                f"- **Safe Window:** Only open windows between **13:00 and 15:30**. During these peak afternoon hours, solar radiation warms the surface and expands the atmospheric boundary layer to ~800+ meters, allowing safe cross-ventilation.\n"
                f"- **Danger Hours:** Keep all windows tightly sealed before 11:30 AM and after 18:00 PM."
            )
        elif is_diy_q:
            answer = (
                "### DIY Corsi-Rosenthal Box Air Purifier Guide\n\n"
                "A Corsi-Rosenthal box filter is a scientifically proven, open-source air purifier that delivers **~450+ CFM clean air delivery rate (CADR)** for under $50:\n\n"
                "1. **Materials:** 1x 20-inch standard box fan, 4x MERV-13 furnace filters (20x20x1), 1x cardboard bottom shroud, duct tape.\n"
                "2. **Assembly:** Tape the 4 filters into a cube with airflow arrows pointing inward toward the center.\n"
                "3. **Seal:** Tape the cardboard bottom shroud to seal the base, then place the box fan on top facing upward.\n"
                "4. **Performance:** Captures 85–90% of PM2.5 particulates, outperforming commercial units costing 5x as much."
            )
        elif is_vulnerable_q:
            answer = (
                f"### High-Risk Family Defense Protocol for {loc} (AQI {aqi_val} - {category_str})\n\n"
                f"**Critical Vulnerability Alert:** Ground PM2.5 concentrations at {station} represent acute pulmonary and cardiovascular hazards for sensitive individuals (infants and seniors with asthma).\n\n"
                f"**Immediate Protection Protocol:**\n"
                f"1. **Infants & Toddlers:** Developing alveolar sacs are highly permeable to ultrafine PM2.5. Keep infants strictly indoors in a closed room with continuous mechanical filtration.\n"
                f"2. **Asthmatic Seniors:** Ground inversion traps fine particulates and nitrous gases. Ensure rescue inhalers are readily accessible, avoid cold-air exertion, and maintain indoor RH around 40-50%.\n"
                f"3. **Indoor Filtration:** Run HEPA purifiers or DIY Corsi-Rosenthal boxes continuously.\n"
                f"4. **Corridor Exposure:** Seal exterior window gaps with weather-stripping foam. If transit is unavoidable, use fitted N95 respirators (never cloth masks)."
            )
        else:
            answer = (
                f"### Atmospheric Smog Advisory for {loc} (AQI {aqi_val} - {category_str})\n\n"
                f"**Current Situation:** Ground sensors at {station} record PM2.5 concentrations at hazardous levels, amplified by nocturnal thermal inversion trapping.\n\n"
                f"**Key Actions:**\n"
                f"- **Vulnerable Members:** Keep children, seniors, and asthmatic family members in filtered indoor rooms.\n"
                f"- **Ventilation:** Keep windows sealed until midday solar convection (13:00 - 15:30).\n"
                f"- **Respiratory Protection:** Wear fitted N95 respirators if traveling through road corridors."
            )

        hacks = [
            IAQHack(
                title="DIY Corsi-Rosenthal Box Air Purifier",
                category=HackCategory.FILTRATION,
                estimated_cost_usd=45.0,
                estimated_setup_time_minutes=25,
                efficiency_rating=EfficiencyRating.VERY_HIGH,
                cadr_estimate_m3h=550.0,
                materials_needed=[
                    "1x 20-inch box fan",
                    "4x MERV 13 furnace filters (20x20x1)",
                    "1x Cardboard shroud",
                    "Duct tape",
                ],
                step_by_step_instructions=[
                    "Tape 4 MERV 13 filters together into a cube with arrows pointing inward.",
                    "Tape the cardboard shroud over the bottom square.",
                    "Place the box fan on top facing upward.",
                    "Seal all edge seams with duct tape.",
                ],
                scientific_rationale="4 filters provide 4x surface area, drastically reducing air resistance and increasing clean air delivery.",
                safety_precautions=[
                    "Ensure fan motor has an inline thermal fuse to prevent overheating."
                ],
            )
        ]

        alternatives = [
            SustainableAlternative(
                current_practice="Solo gasoline vehicle commute in peak morning thermal inversion smog",
                recommended_alternative="Electric metro or carpool with cabin filter on recirculate",
                estimated_emission_reduction_pct=72.0,
                lifestyle_impact="Moderate: transit routing",
                health_benefit_summary="Avoids direct vehicular tailpipe emission plume inhalation in congested road corridors",
            )
        ]

        return AssistantResponse(
            answer=answer,
            location_analyzed=loc,
            indoor_hacks=hacks,
            sustainable_alternatives=alternatives,
            grounding_citations=[
                "WAQI Ground Telemetry Station",
                "Berkeley Earth PM2.5 Inhalation Rule",
            ],
        )

    def _parse_to_schema(
        self,
        llm_text: str,
        request: AssistantRequest,
        context_data: dict[str, Any] | None = None,
    ) -> AssistantResponse:
        """Parses LLM output into typed AssistantResponse."""
        loc = request.location_override or (
            request.family_profile.location
            if request.family_profile
            else "Urban Region"
        )
        return AssistantResponse(
            answer=llm_text.strip(),
            location_analyzed=loc,
            grounding_citations=[
                "WAQI Ground Telemetry Station",
                "Atmospheric Boundary Layer Inversion Physics",
            ],
        )


gemini_service = GeminiService()
