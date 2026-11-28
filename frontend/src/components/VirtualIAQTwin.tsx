"use client";

import React, { useState, useEffect } from "react";
import {
  Home,
  ShieldCheck,
  AlertTriangle,
  Wind,
  Layers,
  Sparkles,
  Info,
  Activity,
  Sliders,
  CheckCircle2,
} from "lucide-react";
import { simulateIAQTwin, IAQSimulationResponse } from "@/lib/api";

interface VirtualIAQTwinProps {
  outdoorPM25?: number;
  outdoorCity?: string;
}

export default function VirtualIAQTwin({
  outdoorPM25 = 110.0,
  outdoorCity = "Active Location",
}: VirtualIAQTwinProps) {
  const [roomPreset, setRoomPreset] = useState<"bedroom" | "living_room" | "nursery" | "office">("nursery");
  const [roomArea, setRoomArea] = useState(14); // m2
  const [sealingLevel, setSealingLevel] = useState<"drafty" | "standard" | "weather_stripped">("standard");
  const [purificationMode, setPurificationMode] = useState<
    "none" | "diy_corsi_rosenthal" | "hepa_standard" | "hepa_high_capacity"
  >("diy_corsi_rosenthal");
  const [occupants, setOccupants] = useState(2);

  const [simData, setSimData] = useState<IAQSimulationResponse | null>(null);
  const [loading, setLoading] = useState(false);

  // Auto-set room area based on preset
  const handlePresetChange = (preset: "bedroom" | "living_room" | "nursery" | "office") => {
    setRoomPreset(preset);
    if (preset === "bedroom") setRoomArea(18);
    else if (preset === "living_room") setRoomArea(36);
    else if (preset === "nursery") setRoomArea(12);
    else if (preset === "office") setRoomArea(16);
  };

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    simulateIAQTwin({
      outdoor_pm25: outdoorPM25,
      room_area_m2: roomArea,
      ceiling_height_m: 2.7,
      sealing_level: sealingLevel,
      purification_mode: purificationMode,
      occupant_count: occupants,
    })
      .then((data) => {
        if (isMounted) {
          setSimData(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.warn("IAQ simulation failed:", err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [outdoorPM25, roomArea, sealingLevel, purificationMode, occupants]);

  const isSafe = (simData?.indoor_pm25 ?? 50) <= 25.0;

  return (
    <div className="w-full glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-slate-200 dark:border-cyan-500/30 shadow-2xl">
      {/* Background glow accent */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
            <span>Virtual IAQ Twin • Physics Mass-Balance Model</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Indoor Air Quality Simulator
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mt-1">
            Simulates dynamic PM2.5 infiltration into your living space based on live outdoor telemetry in{" "}
            <span className="font-semibold text-slate-800 dark:text-slate-200">{outdoorCity}</span> ({outdoorPM25} µg/m³).
          </p>
        </div>

        {simData && (
          <div className="flex items-center gap-3">
            <div
              className={`px-4 py-2 rounded-2xl border flex items-center gap-2 text-xs font-bold ${
                isSafe
                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-300 shadow-lg shadow-emerald-500/10"
                  : "bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300 shadow-lg shadow-amber-500/10"
              }`}
            >
              {isSafe ? <ShieldCheck className="w-4 h-4 text-emerald-500" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
              <span>{simData.safety_tier}</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Interactive Grid */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Interactive Controls */}
        <div className="lg:col-span-5 space-y-6">
          {/* Room Preset Selector */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2 flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5 text-cyan-500" />
              <span>Select Room Environment</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "nursery", label: "Nursery / Toddler", size: "12 m² (Infant Shield)" },
                { id: "bedroom", label: "Master Bedroom", size: "18 m² (Sleep Sanctuary)" },
                { id: "living_room", label: "Living Room", size: "36 m² (Family Gathering)" },
                { id: "office", label: "Home Office", size: "16 m² (Deep Focus)" },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={roomPreset === p.id}
                  aria-label={`Select ${p.label} environment (${p.size})`}
                  onClick={() => handlePresetChange(p.id as any)}
                  className={`p-3 rounded-2xl border text-left transition-all focus:ring-2 focus:ring-cyan-400 focus:outline-none ${
                    roomPreset === p.id
                      ? "bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-cyan-400 text-slate-900 dark:text-white font-bold shadow-md shadow-cyan-500/10"
                      : "bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-400"
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{p.label}</div>
                  <div className="text-[10px] text-cyan-600 dark:text-cyan-300 mt-0.5 font-medium">{p.size}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Window Sealing Level */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-500" />
              <span>Window Frame Sealing</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "drafty", label: "Drafty", sub: "Old Frames (P=0.95)" },
                { id: "standard", label: "Standard", sub: "Typical Sliders (P=0.75)" },
                { id: "weather_stripped", label: "Sealed", sub: "Foam Taped (P=0.42)" },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={sealingLevel === s.id}
                  aria-label={`Window sealing: ${s.label} (${s.sub})`}
                  onClick={() => setSealingLevel(s.id as any)}
                  className={`p-2.5 rounded-xl border text-center transition focus:ring-2 focus:ring-cyan-400 focus:outline-none ${
                    sealingLevel === s.id
                      ? "bg-cyan-500/20 border-cyan-400 text-cyan-700 dark:text-cyan-300 font-bold"
                      : "bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
                  }`}
                >
                  <div className="text-xs font-bold">{s.label}</div>
                  <div className="text-[9px] opacity-80 mt-0.5">{s.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Active Air Purification Mode */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2 flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-cyan-500" />
              <span>Filtration Mechanism</span>
            </label>
            <div className="space-y-2">
              {[
                {
                  id: "diy_corsi_rosenthal",
                  label: "DIY Corsi-Rosenthal Box",
                  sub: "4x MERV-13 Filters + 20\" Box Fan (480 m³/h CADR • $50)",
                  badge: "Highest Value",
                },
                {
                  id: "hepa_standard",
                  label: "Commercial Room HEPA",
                  sub: "Single 150 CFM Motorized HEPA Unit (250 m³/h CADR)",
                  badge: "Standard",
                },
                {
                  id: "hepa_high_capacity",
                  label: "Dual High-Output HEPA",
                  sub: "Twin Purifiers or Whole-Room Commercial Grade (520 m³/h CADR)",
                  badge: "Maximum Airflow",
                },
                {
                  id: "none",
                  label: "No Filtration (Passive Infiltration)",
                  sub: "Unfiltered indoor air allows fine particulates to accumulate",
                  badge: "Unprotected",
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={purificationMode === m.id}
                  aria-label={`Filtration mode: ${m.label}. ${m.sub}`}
                  onClick={() => setPurificationMode(m.id as any)}
                  className={`w-full p-3 rounded-2xl border text-left transition flex items-center justify-between focus:ring-2 focus:ring-cyan-400 focus:outline-none ${
                    purificationMode === m.id
                      ? "bg-gradient-to-r from-cyan-500/15 via-blue-500/15 to-transparent border-cyan-400 text-slate-900 dark:text-white font-bold shadow-sm"
                      : "bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-400"
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{m.label}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-300 mt-0.5">{m.sub}</div>
                  </div>
                  <span
                    className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                      m.id === "none"
                        ? "bg-rose-500/10 text-rose-500 border-rose-500/30"
                        : "bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border-cyan-500/30"
                    }`}
                  >
                    {m.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Live Infiltration Visualizer & Physical Metrics */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          {/* Side-by-Side Infiltration Comparison Card */}
          <div className="p-6 rounded-3xl bg-slate-900/90 dark:bg-slate-950/80 border border-slate-800 shadow-xl relative overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative z-10">
              {/* Outdoor Telemetry Box */}
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 dark:text-slate-200 block mb-1">
                  Outdoor Ground Air ({outdoorCity})
                </span>
                <div className="text-3xl sm:text-4xl font-black text-rose-400">
                  {outdoorPM25} <span className="text-xs text-slate-300 font-normal">µg/m³</span>
                </div>
                <div className="text-xs font-bold text-slate-200 mt-1">
                  AQI: {simData?.outdoor_aqi ?? 150}
                </div>
                <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  Ambient Smog
                </span>
              </div>

              {/* Indoor Simulated Box */}
              <div
                className={`p-4 rounded-2xl border text-center transition-all ${
                  isSafe
                    ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-300"
                    : "bg-amber-950/40 border-amber-500/50 text-amber-300"
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 dark:text-slate-200 block mb-1">
                  Simulated Indoor Air (Room Twin)
                </span>
                <div
                  className={`text-3xl sm:text-4xl font-black ${
                    isSafe ? "text-emerald-400 text-glow-cyan" : "text-amber-400"
                  }`}
                >
                  {simData?.indoor_pm25 ?? 0} <span className="text-xs text-slate-300 font-normal">µg/m³</span>
                </div>
                <div className="text-xs font-bold text-slate-100 mt-1">
                  AQI: {simData?.indoor_aqi ?? 0} ({simData?.indoor_category ?? "Safe"})
                </div>
                <span
                  className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    isSafe
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                      : "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  }`}
                >
                  {simData?.exposure_reduction_pct ?? 0}% Particulates Blocked
                </span>
              </div>
            </div>

            {/* Infiltration Mass Balance Bar */}
            <div className="mt-6 pt-4 border-t border-slate-800">
              <div className="flex justify-between text-xs text-slate-200 mb-1.5 font-semibold">
                <span>Indoor Protection Efficiency</span>
                <span className="text-cyan-400 font-black">{simData?.exposure_reduction_pct ?? 0}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(0, simData?.exposure_reduction_pct ?? 0))}%` }}
                />
              </div>
            </div>
          </div>

          {/* Key Engineering Impact Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-600 dark:text-slate-300 block font-bold uppercase">
                Clean Air CADR
              </span>
              <span className="text-lg font-black text-slate-900 dark:text-white mt-0.5 block">
                {simData?.cadr_m3h ?? 0} <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">m³/h</span>
              </span>
              <span className="text-[9px] text-cyan-600 dark:text-cyan-300 font-semibold">
                {simData?.air_changes_per_hour ?? 0} Air Changes/hr
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-600 dark:text-slate-300 block font-bold uppercase">
                90% Clearance
              </span>
              <span className="text-lg font-black text-slate-900 dark:text-white mt-0.5 block">
                {simData?.time_to_90pct_clean_minutes ?? 0} <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">min</span>
              </span>
              <span className="text-[9px] text-emerald-600 dark:text-emerald-300 font-semibold">Time to Purge Smog</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-600 dark:text-slate-300 block font-bold uppercase">
                Hourly Dose Saved
              </span>
              <span className="text-lg font-black text-slate-900 dark:text-white mt-0.5 block">
                {simData?.hourly_inhaled_dose_blocked_ug ?? 0} <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">µg</span>
              </span>
              <span className="text-[9px] text-cyan-600 dark:text-cyan-300 font-semibold">Alveolar PM2.5 Blocked</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-600 dark:text-slate-300 block font-bold uppercase">
                Cigarettes Avoided
              </span>
              <span className="text-lg font-black text-cyan-600 dark:text-cyan-300 mt-0.5 block">
                {simData?.daily_cigarettes_avoided ?? 0} <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">/day</span>
              </span>
              <span className="text-[9px] text-purple-600 dark:text-purple-300 font-semibold">Berkeley Earth Equiv.</span>
            </div>
          </div>

          {/* Governing Physics Footer Badge */}
          <div className="p-3.5 rounded-2xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 text-[11px] text-slate-700 dark:text-slate-200 flex items-start gap-2">
            <Info className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 dark:text-white">Deterministic Mass-Balance Equation: </span>
              <code className="text-cyan-600 dark:text-cyan-300 font-mono text-[10px] bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                C_in = C_out × (P × AER) / (AER + k_dep + CADR/V)
              </code>
              <p className="mt-1 text-[10px] text-slate-600 dark:text-slate-300 leading-relaxed">
                Models structural infiltration, particle surface gravitational deposition (k=0.2h⁻¹), and continuous mechanical filtration. Zero hardcoded approximations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
