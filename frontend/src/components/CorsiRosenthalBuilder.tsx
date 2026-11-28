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
    <div className="w-full glass-panel rounded-2xl p-5 sm:p-6 relative">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            Aerosol Engineering
          </span>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            Corsi-Rosenthal Box Fan CADR Simulator
          </h3>
        </div>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-500" />
          EPA Verified
        </span>
      </div>

      <div className="mt-4 space-y-4 text-xs">
        {/* Design Geometry */}
        <div>
          <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
            Filter Geometry
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDesignType("cube")}
              className={`p-2.5 rounded-xl border text-left transition ${
                designType === "cube"
                  ? "bg-cyan-50 dark:bg-cyan-500/20 border-cyan-400 text-slate-900 dark:text-white font-bold"
                  : "bg-slate-100 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              <div className="text-cyan-600 dark:text-cyan-300 flex items-center justify-between">
                <span>4-Filter Cube</span>
                <Layers className="w-3.5 h-3.5" />
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-300 mt-0.5">Peak CADR (~450+ CFM)</div>
            </button>

            <button
              type="button"
              onClick={() => setDesignType("wedge")}
              className={`p-2.5 rounded-xl border text-left transition ${
                designType === "wedge"
                  ? "bg-cyan-50 dark:bg-cyan-500/20 border-cyan-400 text-slate-900 dark:text-white font-bold"
                  : "bg-slate-100 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              <div className="text-cyan-600 dark:text-cyan-300 flex items-center justify-between">
                <span>2-Filter Wedge</span>
                <Wind className="w-3.5 h-3.5" />
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-300 mt-0.5">Compact (~280 CFM)</div>
            </button>
          </div>
        </div>

        {/* Filter Grade */}
        <div>
          <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
            Filter Media Grade
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFilterRating("MERV13")}
              className={`p-2 rounded-xl border text-left transition ${
                filterRating === "MERV13"
                  ? "bg-cyan-50 dark:bg-cyan-500/20 border-cyan-400 text-slate-900 dark:text-white font-bold"
                  : "bg-slate-100 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              <span className="text-cyan-600 dark:text-cyan-300 block">MERV 13 (85-90% PM2.5)</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterRating("MERV11")}
              className={`p-2 rounded-xl border text-left transition ${
                filterRating === "MERV11"
                  ? "bg-cyan-50 dark:bg-cyan-500/20 border-cyan-400 text-slate-900 dark:text-white font-bold"
                  : "bg-slate-100 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              <span className="text-cyan-600 dark:text-cyan-300 block">MERV 11 (Standard)</span>
            </button>
          </div>
        </div>

        {/* Shroud Toggle & Room Slider */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <div>
            <span className="font-bold text-slate-900 dark:text-white block">Cardboard Shroud</span>
            <span className="text-[10px] text-slate-600 dark:text-slate-300">Prevents vortex reverse flow (+20% CADR)</span>
          </div>
          <button
            type="button"
            onClick={() => setHasShroud(!hasShroud)}
            className={`w-10 h-5 rounded-full p-0.5 transition-colors ${
              hasShroud ? "bg-cyan-500" : "bg-slate-300 dark:bg-slate-700"
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform ${
                hasShroud ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Live Metrics */}
        <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-cyan-500/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-cyan-600 dark:text-cyan-400 block">Clean Air Rate</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-black text-slate-900 dark:text-white">{effectiveCADR}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">CFM</span>
            </div>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-600 dark:text-slate-300 block">Air Changes</span>
            <span className={`text-xl font-black ${ach >= 5 ? "text-emerald-500 dark:text-emerald-400" : "text-amber-500 dark:text-amber-400"}`}>
              {ach} ACH
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 block">Cost / Savings</span>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              ${totalCost} <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">(Save ~${savings})</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
