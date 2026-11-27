"use client";

import React, { useState } from "react";
import { Wrench, ShieldCheck, Wind, Layers } from "lucide-react";

export default function CorsiRosenthalBuilder() {
  const [filterRating, setFilterRating] = useState<"MERV13" | "MERV11">("MERV13");
  const [designType, setDesignType] = useState<"cube" | "wedge">("cube");
  const [hasShroud, setHasShroud] = useState(true);
  const [roomAreaSqFt, setRoomAreaSqFt] = useState(350);

  let baseCADR = designType === "cube" ? 420 : 270;
  if (filterRating === "MERV13") baseCADR *= 1.15;
  if (hasShroud) baseCADR *= 1.18;
  const effectiveCADR = Math.round(baseCADR);

  const roomVolume = roomAreaSqFt * 8;
  const ach = Number(((effectiveCADR * 60) / roomVolume).toFixed(1));

  const totalCost = designType === "cube" ? (filterRating === "MERV13" ? 58 : 46) : 38;
  const commercialEquivalentCost = 320;
  const savings = commercialEquivalentCost - totalCost;

  return (
    <div className="w-full glass-panel rounded-2xl p-6 sm:p-7 relative transition-colors shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            Open-Source Aerosol Engineering
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            DIY Corsi-Rosenthal Box Fan Filter Builder
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            Verified Open-Source Design
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Interactive Configuration Controls */}
        <div className="md:col-span-7 space-y-5">
          {/* Design Geometry */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2">
              Filter Geometry & Assembly Style
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDesignType("cube")}
                className={`p-3 rounded-xl border text-left transition ${
                  designType === "cube"
                    ? "bg-cyan-50 dark:bg-cyan-500/20 border-cyan-500 text-slate-900 dark:text-white shadow-sm"
                    : "bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <div className="font-bold text-sm text-cyan-700 dark:text-cyan-300 flex items-center justify-between">
                  <span>4-Filter Cube</span>
                  <Layers className="w-4 h-4" />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Peak CADR (~450+ CFM), lowest resistance.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDesignType("wedge")}
                className={`p-3 rounded-xl border text-left transition ${
                  designType === "wedge"
                    ? "bg-cyan-50 dark:bg-cyan-500/20 border-cyan-500 text-slate-900 dark:text-white shadow-sm"
                    : "bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <div className="font-bold text-sm text-cyan-700 dark:text-cyan-300 flex items-center justify-between">
                  <span>2-Filter Wedge</span>
                  <Wind className="w-4 h-4" />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Compact footprint (~280 CFM).
                </div>
              </button>
            </div>
          </div>

          {/* Filter MERV Rating */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2">
              Filter Grade Media
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFilterRating("MERV13")}
                className={`p-3 rounded-xl border text-left transition ${
                  filterRating === "MERV13"
                    ? "bg-cyan-50 dark:bg-cyan-500/20 border-cyan-500 text-slate-900 dark:text-white"
                    : "bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                <span className="font-bold text-sm text-cyan-700 dark:text-cyan-300 block">MERV 13 (Recommended)</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">Captures 85-90% PM2.5.</span>
              </button>

              <button
                type="button"
                onClick={() => setFilterRating("MERV11")}
                className={`p-3 rounded-xl border text-left transition ${
                  filterRating === "MERV11"
                    ? "bg-cyan-50 dark:bg-cyan-500/20 border-cyan-500 text-slate-900 dark:text-white"
                    : "bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                <span className="font-bold text-sm text-cyan-700 dark:text-cyan-300 block">MERV 11 (Standard)</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">Captures 65-75% dust.</span>
              </button>
            </div>
          </div>

          {/* Cardboard Shroud Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-sm font-bold text-slate-900 dark:text-white block">Include Cardboard Shroud</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Prevents tip vortex air leakage, boosting CADR by ~20%.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setHasShroud(!hasShroud)}
              className={`w-12 h-6 rounded-full p-1 transition-colors ${
                hasShroud ? "bg-cyan-500" : "bg-slate-300 dark:bg-slate-700"
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white dark:bg-slate-950 transition-transform ${
                  hasShroud ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Room Area Slider */}
          <div>
            <div className="flex justify-between text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">
              <span>Target Room Floor Area</span>
              <span className="text-cyan-600 dark:text-cyan-400 font-bold">{roomAreaSqFt} sq. ft ({Math.round(roomAreaSqFt * 0.0929)} m²)</span>
            </div>
            <input
              type="range"
              min="100"
              max="800"
              step="25"
              value={roomAreaSqFt}
              onChange={(e) => setRoomAreaSqFt(Number(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Live CADR Output Card */}
        <div className="md:col-span-5 p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-cyan-500/30 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 block">
              Performance Simulation
            </span>

            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Clean Air Delivery Rate (CADR)</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-black text-cyan-600 dark:text-cyan-300">{effectiveCADR}</span>
                <span className="text-sm font-semibold text-slate-500">CFM</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Air Changes Per Hour (ACH)</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className={`text-2xl font-black ${ach >= 5 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                  {ach} ACH
                </span>
                <span className="text-xs text-slate-500">
                  {ach >= 5 ? "(Exceeds 5+ ACH)" : "(Standard bedroom)"}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/30 text-xs">
              <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300 font-bold mb-1">
                <span>DIY Cost: ~${totalCost}</span>
                <span className="line-through text-slate-400">Commercial: ~${commercialEquivalentCost}</span>
              </div>
              <p className="text-emerald-900 dark:text-emerald-200/90 font-medium">
                Save approximately <strong>${savings}</strong> while getting higher airflow!
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Wrench className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
            <span>1x 20" Box Fan + {designType === "cube" ? "4x" : "2x"} {filterRating} Filters + Tape.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
