"use client";

import React, { useState, useEffect } from "react";
import { calculateDirectImpact, ImpactResponse } from "@/lib/api";
import { formatNumber } from "@/lib/utils";
import { Activity, HeartPulse, Cigarette, Leaf, Wind } from "lucide-react";

export default function ImpactCalculator({ initialAQI = 320 }: { initialAQI?: number }) {
  const [purifierHours, setPurifierHours] = useState(8);
  const [maskType, setMaskType] = useState("N95");
  const [outdoorReducedHours, setOutdoorReducedHours] = useState(2);
  const [commuteMode, setCommuteMode] = useState("metro");
  const [sustainableCooking, setSustainableCooking] = useState(true);
  const [metrics, setMetrics] = useState<ImpactResponse | null>(null);

  const recalculate = async () => {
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
    }
  };

  useEffect(() => {
    recalculate();
  }, [purifierHours, maskType, outdoorReducedHours, commuteMode, sustainableCooking, initialAQI]);

  return (
    <div className="w-full glass-panel rounded-2xl p-6 sm:p-7 relative transition-colors shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            Scientific Quantifier
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            Personal & Community Health Impact Simulator
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
            <Activity className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
            Berkeley Earth Formula
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Sliders & Controls */}
        <div className="md:col-span-6 space-y-4">
          {/* Purifier Usage Hours */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              <span>Indoor Air Purifier Run Time</span>
              <span className="text-cyan-600 dark:text-cyan-400 font-bold">{purifierHours} Hours/Day</span>
            </div>
            <input
              type="range"
              min="0"
              max="24"
              value={purifierHours}
              onChange={(e) => setPurifierHours(Number(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </div>

          {/* Mask Type Selection */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Outdoor Protection
            </label>
            <div className="grid grid-cols-3 gap-2">
              {["N95", "Surgical", "None"].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMaskType(m)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                    maskType === m
                      ? "bg-cyan-50 dark:bg-cyan-500/20 border-cyan-500 text-cyan-700 dark:text-cyan-300"
                      : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {m === "N95" ? "N95 (95%)" : m === "Surgical" ? "Surgical (40%)" : "None (0%)"}
                </button>
              ))}
            </div>
          </div>

          {/* Reduced Outdoor Exposure */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              <span>Outdoor Time Shifted Indoors</span>
              <span className="text-cyan-600 dark:text-cyan-400 font-bold">{outdoorReducedHours} Hours Shifted</span>
            </div>
            <input
              type="range"
              min="0"
              max="8"
              value={outdoorReducedHours}
              onChange={(e) => setOutdoorReducedHours(Number(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </div>

          {/* Commute Mode */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Transit Alternative
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "metro", name: "Metro / EV" },
                { id: "bus", name: "Public Bus" },
                { id: "diesel_car", name: "Private Car" },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCommuteMode(c.id)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                    commuteMode === c.id
                      ? "bg-cyan-50 dark:bg-cyan-500/20 border-cyan-500 text-cyan-700 dark:text-cyan-300"
                      : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Impact Live Cards */}
        <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-cyan-500/30 flex flex-col justify-between">
            <div>
              <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-1.5">
                <HeartPulse className="w-4 h-4" />
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">PM2.5 Averted</span>
              <div className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
                {metrics ? formatNumber(metrics.avoided_pm25_inhalation_ug, 0) : "1,450"}{" "}
                <span className="text-xs text-cyan-600 dark:text-cyan-400 font-bold">µg</span>
              </div>
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block">
              Inhalation Dose Formula
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-amber-500/30 flex flex-col justify-between">
            <div>
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-1.5">
                <Cigarette className="w-4 h-4" />
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Cigarettes Avoided</span>
              <div className="mt-1 text-2xl font-black text-amber-600 dark:text-amber-300">
                {metrics ? formatNumber(metrics.cigarette_equivalents_avoided, 1) : "3.2"}{" "}
                <span className="text-xs text-slate-500 font-bold">Cigs</span>
              </div>
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block">
              Berkeley Earth Standard
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-blue-500/30 flex flex-col justify-between">
            <div>
              <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-1.5">
                <Wind className="w-4 h-4" />
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Clean Air Filtered</span>
              <div className="mt-1 text-2xl font-black text-blue-600 dark:text-blue-300">
                {metrics ? formatNumber(metrics.clean_air_delivered_m3, 0) : "3,600"}{" "}
                <span className="text-xs text-slate-500 font-bold">m³</span>
              </div>
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block">
              Indoor CADR Delivery
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-emerald-500/30 flex flex-col justify-between">
            <div>
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-1.5">
                <Leaf className="w-4 h-4" />
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">CO2 Mitigated</span>
              <div className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-300">
                {metrics ? formatNumber(metrics.co2_kg_saved, 1) : "4.8"}{" "}
                <span className="text-xs text-slate-500 font-bold">kg</span>
              </div>
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block">
              Green Transit Displacement
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
