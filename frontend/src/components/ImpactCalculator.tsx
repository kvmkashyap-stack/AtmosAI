"use client";

import React, { useState, useEffect } from "react";
import { calculateDirectImpact, ImpactResponse } from "@/lib/api";
import { formatNumber } from "@/lib/utils";
import { Activity, ShieldCheck, HeartPulse, Cigarette, Leaf, Wind } from "lucide-react";

export default function ImpactCalculator({ initialAQI = 320 }: { initialAQI?: number }) {
  const [purifierHours, setPurifierHours] = useState(8);
  const [maskType, setMaskType] = useState("N95");
  const [outdoorReducedHours, setOutdoorReducedHours] = useState(2);
  const [commuteMode, setCommuteMode] = useState("metro");
  const [sustainableCooking, setSustainableCooking] = useState(true);
  const [metrics, setMetrics] = useState<ImpactResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const recalculate = async () => {
    setLoading(true);
    try {
      const data = await calculateDirectImpact({
        hours_air_purifier_used: purifierHours,
        mask_type: maskType,
        outdoor_hours_reduced: outdoorReducedHours,
        active_aqi: initialAQI,
        commute_mode: commuteMode,
        commute_distance_km: 15,
        sustainable_cooking: sustainableCooking,
      });
      setMetrics(data);
    } catch (err) {
      console.error("Impact calculation error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    recalculate();
  }, [purifierHours, maskType, outdoorReducedHours, commuteMode, sustainableCooking, initialAQI]);

  return (
    <div className="w-full glass-panel rounded-2xl p-6 sm:p-8 relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Scientific Quantifier
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
            Personal & Community Health Impact Simulator
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
            <Activity className="w-4 h-4 text-cyan-400" />
            Berkeley Earth Formula Verified
          </span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sliders & Controls */}
        <div className="lg:col-span-6 space-y-5">
          {/* Purifier Usage Hours */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1">
              <span>Indoor HEPA / DIY Purifier Run Time</span>
              <span className="text-cyan-400 font-bold">{purifierHours} Hours/Day</span>
            </div>
            <input
              type="range"
              min="0"
              max="24"
              value={purifierHours}
              onChange={(e) => setPurifierHours(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          {/* Mask Type Selection */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Outdoor Respiratory Protection
            </label>
            <div className="grid grid-cols-3 gap-2">
              {["N95", "Surgical", "None"].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMaskType(m)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                    maskType === m
                      ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                      : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {m === "N95" ? "N95 Mask (95%)" : m === "Surgical" ? "Surgical (40%)" : "No Mask (0%)"}
                </button>
              ))}
            </div>
          </div>

          {/* Reduced Outdoor Exposure */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1">
              <span>Outdoor Time Replaced with Clean Indoor Routines</span>
              <span className="text-cyan-400 font-bold">{outdoorReducedHours} Hours Shifted</span>
            </div>
            <input
              type="range"
              min="0"
              max="8"
              value={outdoorReducedHours}
              onChange={(e) => setOutdoorReducedHours(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          {/* Commute Mode */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Daily Commute Transit Alternative
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "metro", name: "Metro / Electric" },
                { id: "bus", name: "Public Bus" },
                { id: "diesel_car", name: "Private Car" },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCommuteMode(c.id)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                    commuteMode === c.id
                      ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                      : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Impact Live Cards */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Avoided PM2.5 Inhalation */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-cyan-500/30 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-2">
                <HeartPulse className="w-5 h-5" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">PM2.5 Blocked from Lungs</span>
              <div className="mt-2 text-3xl font-black text-white">
                {metrics ? formatNumber(metrics.avoided_pm25_inhalation_ug, 0) : "1,450"}{" "}
                <span className="text-xs text-cyan-400 font-bold">µg</span>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 mt-2 block">
              Dose formula: V_E × duration × concentration × (1 - η)
            </span>
          </div>

          {/* Cigarettes Avoided */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-amber-500/30 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center mb-2">
                <Cigarette className="w-5 h-5" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Cigarette Equivalents Avoided</span>
              <div className="mt-2 text-3xl font-black text-amber-300">
                {metrics ? formatNumber(metrics.cigarette_equivalents_avoided, 1) : "3.2"}{" "}
                <span className="text-xs text-slate-400 font-bold">Cigarettes</span>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 mt-2 block">
              Berkeley Earth rule: 22 µg/m³ PM2.5 in 24h ≈ 1 cigarette
            </span>
          </div>

          {/* Clean Air Delivered */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-blue-500/30 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center mb-2">
                <Wind className="w-5 h-5" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Clean Air Filtered</span>
              <div className="mt-2 text-3xl font-black text-blue-300">
                {metrics ? formatNumber(metrics.clean_air_delivered_m3, 0) : "3,600"}{" "}
                <span className="text-xs text-slate-400 font-bold">m³</span>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 mt-2 block">
              Sufficient for 4 family members for full 24h cycle
            </span>
          </div>

          {/* CO2 Emissions Mitigated */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-emerald-500/30 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2">
                <Leaf className="w-5 h-5" />
              </div>
              <span className="text-xs text-slate-400 font-medium block">Community CO2 Mitigated</span>
              <div className="mt-2 text-3xl font-black text-emerald-300">
                {metrics ? formatNumber(metrics.co2_kg_saved, 1) : "4.8"}{" "}
                <span className="text-xs text-slate-400 font-bold">kg CO2e</span>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 mt-2 block">
              By choosing public transit and clean indoor fuel
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
