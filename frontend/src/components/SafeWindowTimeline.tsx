"use client";

import React, { useState, useEffect } from "react";
import { fetchVentilationWindow, VentilationWindowResponse } from "@/lib/api";
import { ShieldAlert, CheckCircle2, Info } from "lucide-react";

export default function SafeWindowTimeline({ city = "Delhi" }: { city?: string }) {
  const [windowData, setWindowData] = useState<VentilationWindowResponse | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetchVentilationWindow(city).then((data) => {
      if (isMounted) setWindowData(data);
    });
    return () => {
      isMounted = false;
    };
  }, [city]);

  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="w-full glass-panel rounded-2xl p-5 sm:p-6 relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            Diurnal Inversion Physics
          </span>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            24-Hour Daylight Ventilation Timeline
          </h3>
        </div>

        {windowData && (
          <div>
            {windowData.is_window_open ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/50">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                Window Open (13:00 - 15:30)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/50">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                Windows Sealed
              </span>
            )}
          </div>
        )}
      </div>

      {/* 24-Hour Visual Bar */}
      <div className="mt-4 space-y-2">
        <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 font-medium px-1">
          <span>00:00</span>
          <span>06:00 (Trap)</span>
          <span className="text-cyan-600 dark:text-cyan-400 font-bold">13:00 - 15:30 (Solar Safe)</span>
          <span>18:00</span>
          <span>23:00</span>
        </div>

        {/* Hour Blocks */}
        <div className="grid grid-cols-24 gap-1 h-8 rounded-xl overflow-hidden p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {hours.map((hr) => {
            const isSafe = hr >= 13 && hr < 16;
            const isSevereInversion = hr < 9 || hr >= 20;
            return (
              <div
                key={hr}
                title={`${hr}:00 - ${isSafe ? "Safe Daylight Window" : isSevereInversion ? "Severe Inversion" : "Moderate Risk"}`}
                className={`rounded h-full transition-all duration-200 cursor-pointer ${
                  isSafe
                    ? "bg-gradient-to-t from-cyan-500 to-emerald-400 shadow-sm shadow-cyan-400/50"
                    : isSevereInversion
                    ? "bg-purple-300 dark:bg-purple-900/70 dark:border dark:border-purple-600/50 hover:bg-purple-800"
                    : "bg-slate-300 dark:bg-slate-700/80 hover:bg-slate-600"
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 px-1">
          <span className="text-cyan-600 dark:text-cyan-400 font-medium">● Safe Solar Window</span>
          <span>● Nocturnal Inversion Cap</span>
        </div>
      </div>
    </div>
  );
}
