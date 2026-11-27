"use client";

import React, { useState, useEffect } from "react";
import { fetchVentilationWindow, VentilationWindowResponse } from "@/lib/api";
import { Sun, Moon, ShieldAlert, CheckCircle2, Clock, Info } from "lucide-react";

export default function SafeWindowTimeline({ city = "Delhi" }: { city?: string }) {
  const [windowData, setWindowData] = useState<VentilationWindowResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetchVentilationWindow(city).then((data) => {
      if (isMounted) {
        setWindowData(data);
        setLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [city]);

  // Hours: 0 to 23
  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="w-full glass-panel rounded-2xl p-6 sm:p-8 relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-800">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Diurnal Inversion Physics
          </span>
          <h3 className="text-xl font-bold text-white mt-0.5">
            24-Hour Safe Daylight Ventilation Planner
          </h3>
        </div>

        {windowData && (
          <div className="flex items-center gap-2">
            {windowData.is_window_open ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/50">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Ventilation Window Active Now (13:00 - 15:30)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/50">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                Windows Sealed (Inversion Traps Particulates)
              </span>
            )}
          </div>
        )}
      </div>

      {/* Explanation Banner */}
      <div className="mt-5 p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs sm:text-sm text-slate-300 flex items-start gap-3">
        <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-white">Why diurnal timing matters:</strong> During severe winter smog, nocturnal radiative cooling creates a surface thermal inversion cap under 100 meters, trapping toxic smoke against the ground. Between <strong>13:00 and 15:30</strong>, solar noon convective thermals expand the planetary boundary layer to 800+ meters, making it the only safe window for brief cross-ventilation.
        </p>
      </div>

      {/* 24-Hour Visual Bar */}
      <div className="mt-6 space-y-2">
        <div className="flex justify-between text-[11px] text-slate-400 font-medium px-1">
          <span>00:00 (Midnight Inversion)</span>
          <span>06:00 (Peak Morning Smog)</span>
          <span className="text-cyan-400 font-bold">13:00 - 15:30 (Solar Safe Window)</span>
          <span>18:00 (Evening Peak)</span>
          <span>23:00</span>
        </div>

        {/* Hour Blocks */}
        <div className="grid grid-cols-24 gap-1 h-9 rounded-xl overflow-hidden p-1 bg-slate-900 border border-slate-800">
          {hours.map((hr) => {
            const isSafe = hr >= 13 && hr < 16;
            const isSevereInversion = hr < 9 || hr >= 20;
            return (
              <div
                key={hr}
                title={`${hr}:00 - ${isSafe ? "Safe Daylight Window" : isSevereInversion ? "Severe Inversion (Trap)" : "Elevated Risk"}`}
                className={`rounded h-full transition-all duration-200 cursor-pointer ${
                  isSafe
                    ? "bg-gradient-to-t from-cyan-500 to-emerald-400 hover:brightness-125 shadow-sm shadow-cyan-400/50"
                    : isSevereInversion
                    ? "bg-purple-950/80 hover:bg-purple-900 border border-purple-800/40"
                    : "bg-slate-800/80 hover:bg-slate-700"
                }`}
              />
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-2 px-1">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-gradient-to-r from-cyan-400 to-emerald-400" />
            <span className="text-slate-200 font-medium">Safe Daylight Ventilation (Convective Mixing)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-purple-950 border border-purple-800/40" />
            <span>Severe Radiative Inversion (Keep Windows Sealed)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-slate-800" />
            <span>Moderate Risk</span>
          </div>
        </div>
      </div>
    </div>
  );
}
