"use client";

import React, { useState, useEffect, useCallback } from "react";
import { calculateDirectImpact, ImpactResponse } from "@/lib/api";
import { formatNumber } from "@/lib/utils";
import { HeartPulse, Cigarette, Leaf, Wind } from "lucide-react";

export default function ImpactCalculator({ initialAQI = 320 }: { initialAQI?: number }) {
  const [purifierHours, setPurifierHours] = useState(8);
  const [maskType, setMaskType] = useState("N95");
  const [outdoorReducedHours, setOutdoorReducedHours] = useState(2);
  const [commuteMode, setCommuteMode] = useState("metro");
  const [metrics, setMetrics] = useState<ImpactResponse | null>(null);

  const recalculate = useCallback(async () => {
    try {
      const data = await calculateDirectImpact({
        hours_air_purifier_used: purifierHours,
        mask_type: maskType,
        outdoor_hours_reduced: outdoorReducedHours,
        active_aqi: initialAQI,
        commute_mode: commuteMode,
        commute_distance_km: 15,
        sustainable_cooking: true,
      });
      setMetrics(data);
    } catch (err) {
      console.error("Impact calculation error:", err);
    }
  }, [purifierHours, maskType, outdoorReducedHours, commuteMode, initialAQI]);

  useEffect(() => {
    recalculate();
  }, [recalculate]);

  return (
    <div className="w-full glass-panel rounded-2xl p-5 sm:p-6 relative">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            Scientific Quantifier
          </span>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            Personal & Community Health Impact
          </h3>
        </div>
      </div>

      <div className="mt-4 space-y-4 text-xs">
        {/* Purifier run slider */}
        <div>
          <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300 mb-1">
            <span>Air Filtration Run Time</span>
            <span className="text-cyan-600 dark:text-cyan-400 font-bold">{purifierHours} Hours/Day</span>
          </div>
          <input
            id="purifier-hours-slider"
            type="range"
            min="0"
            max="24"
            aria-label="Air filtration run time in hours per day"
            aria-valuenow={purifierHours}
            aria-valuemin={0}
            aria-valuemax={24}
            value={purifierHours}
            onChange={(e) => setPurifierHours(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>

        {/* Mask Selector */}
        <div>
          <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
            Outdoor Respiratory Protection
          </label>
          <div className="grid grid-cols-3 gap-2">
            {["N95", "Surgical", "None"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMaskType(m)}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition ${
                  maskType === m
                    ? "bg-cyan-50 dark:bg-cyan-500/20 border-cyan-400 text-cyan-700 dark:text-cyan-300"
                    : "bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                {m === "N95" ? "N95 Mask (95%)" : m === "Surgical" ? "Surgical (40%)" : "No Mask"}
              </button>
            ))}
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-500 dark:text-slate-300 font-medium block">PM2.5 Blocked</span>
            <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
              {metrics ? formatNumber(metrics.avoided_pm25_inhalation_ug, 0) : "1,450"}{" "}
              <span className="text-[10px] text-cyan-600 dark:text-cyan-400">µg</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-500 dark:text-slate-300 font-medium block">Cigarettes Avoided</span>
            <div className="text-xl font-black text-amber-600 dark:text-amber-300 mt-0.5">
              {metrics ? formatNumber(metrics.cigarette_equivalents_avoided, 1) : "3.2"}{" "}
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">cigs</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-500 dark:text-slate-300 font-medium block">Clean Air Filtered</span>
            <div className="text-xl font-black text-blue-600 dark:text-blue-300 mt-0.5">
              {metrics ? formatNumber(metrics.clean_air_delivered_m3, 0) : "3,600"}{" "}
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">m³</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-500 dark:text-slate-300 font-medium block">CO2 Mitigated</span>
            <div className="text-xl font-black text-emerald-600 dark:text-emerald-300 mt-0.5">
              {metrics ? formatNumber(metrics.co2_kg_saved, 1) : "4.8"}{" "}
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">kg</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
