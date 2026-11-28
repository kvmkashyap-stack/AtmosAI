"use client";

import React, { useState, useEffect } from "react";
import {
  Sun,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Compass,
  ArrowUpRight,
  Radio,
  Layers,
} from "lucide-react";
import { fetchInversionRadar, InversionRadarResponse } from "@/lib/api";

interface DiurnalInversionRadarProps {
  city?: string;
}

export default function DiurnalInversionRadar({ city = "Delhi" }: DiurnalInversionRadarProps) {
  const [radar, setRadar] = useState<InversionRadarResponse | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchInversionRadar(city)
      .then((data) => {
        if (isMounted) {
          setRadar(data);
          setSecondsLeft(data.countdown_seconds_remaining);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.warn("Failed to fetch inversion radar:", err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [city]);

  // Live countdown timer ticking every second
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [secondsLeft]);

  // Format seconds to HH:MM:SS
  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0")}m ${String(secs).padStart(2, "0")}s`;
  };

  const isWindowActive = radar?.is_convective_window_active_now ?? false;

  return (
    <div className="w-full glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-slate-200 dark:border-cyan-500/30 shadow-2xl">
      {/* Background radial atmosphere effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-r from-cyan-500/10 via-blue-600/10 to-emerald-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30 mb-2">
            <Radio className="w-3.5 h-3.5 text-cyan-500 animate-pulse" />
            <span>Atmospheric Inversion Radar • Live Planetary Boundary Layer (PBL)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Diurnal Inversion & Ventilation Radar
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mt-1">
            Tracking vertical dispersion capacity and solar convection in{" "}
            <span className="font-semibold text-slate-800 dark:text-slate-200">{city}</span>.
          </p>
        </div>

        {/* Live Window State Badge */}
        <div>
          {isWindowActive ? (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/50 shadow-lg shadow-emerald-500/10 text-xs font-black animate-pulse">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>CONVECTIVE WINDOW OPEN (13:00 - 15:30)</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/50 shadow-lg shadow-amber-500/10 text-xs font-black">
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              <span>THERMAL INVERSION LID LOCKED</span>
            </div>
          )}
        </div>
      </div>

      {/* Primary Radar Dashboard Grid */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Countdown HUD Card */}
        <div className="p-6 rounded-2xl bg-slate-900/90 dark:bg-slate-950/80 border border-slate-800 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
              <span>{radar?.countdown_target_label || "Countdown to Safe Window"}</span>
              <Clock className="w-4 h-4 text-cyan-400" />
            </div>
            <div
              role="timer"
              aria-live="polite"
              aria-atomic="true"
              aria-label={`Countdown to safe solar window: ${formatTime(secondsLeft)}`}
              className="text-3xl sm:text-4xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 text-glow-cyan py-2"
            >
              {formatTime(secondsLeft)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              {isWindowActive
                ? "Optimal daylight period: Solar irradiance has lifted the inversion ceiling to maximum height."
                : "Nocturnal radiative cooling traps PM2.5 near street level. Wait for peak solar heating at 13:00."}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Safe Window Schedule:</span>
            <span className="font-bold text-cyan-300">{radar?.safe_window_interval || "13:00 - 15:30"}</span>
          </div>
        </div>

        {/* Boundary Layer Height Card */}
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
              <span>Boundary Layer Ceiling (H_PBL)</span>
              <Compass className="w-4 h-4 text-cyan-500" />
            </div>
            <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white py-2">
              {radar?.current_pbl_height_meters ?? 180}{" "}
              <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">meters</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              {radar?.current_stage_description || "Boundary layer tracks vertical dilution volume for ground emissions."}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex justify-between text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
              <span>Vertical Mixing Capacity</span>
              <span className="text-cyan-600 dark:text-cyan-400">
                {Math.round(((radar?.current_pbl_height_meters ?? 180) / 1050) * 100)}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500"
                style={{
                  width: `${Math.min(100, Math.max(10, ((radar?.current_pbl_height_meters ?? 180) / 1050) * 100))}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Inversion Trapping Index Card */}
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
              <span>Ground Smog Trapping Index</span>
              <ShieldAlert className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-3xl sm:text-4xl font-black text-amber-600 dark:text-amber-400 py-2">
              {radar?.current_trapping_index_pct ?? 85}{" "}
              <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">%</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              {radar?.recommended_action || "Keep windows sealed until solar convection dissipates the inversion cap."}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex justify-between text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
              <span>Inversion Lid Intensity</span>
              <span className="text-amber-600 dark:text-amber-400">
                {radar?.current_trapping_index_pct ?? 85}% Stagnant
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, radar?.current_trapping_index_pct ?? 85))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 24-Hour Diurnal Curve Strip */}
      <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            24-Hour Diurnal Boundary Layer Curve & Hourly Risk Profile
          </span>
          <div className="flex items-center gap-4 text-[10px] text-slate-600 dark:text-slate-300 font-semibold">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500 shadow-sm" /> Safe Solar Window (13:00 - 15:30)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-amber-500 shadow-sm" /> Morning Mixing
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-purple-500 dark:bg-purple-400 shadow-sm" /> Nocturnal Inversion Cap
            </span>
          </div>
        </div>

        {/* 24 Interactive Column Blocks */}
        <div className="grid grid-cols-24 gap-1 h-14 rounded-2xl p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(radar?.hourly_diurnal_curve || Array.from({ length: 24 }, (_, i) => ({
            hour: i,
            pbl_height_meters: i >= 13 && i <= 15 ? 980 : i < 9 || i >= 19 ? 180 : 550,
            trapping_index_pct: i >= 13 && i <= 15 ? 10 : 85,
            is_safe_window: i >= 13 && i <= 15,
            stage_label: i >= 13 && i <= 15 ? "Solar Safe Window" : "Inversion Locked",
          }))).map((pt: any) => {
            const isSafe = pt.is_safe_window;
            const isNocturnal = pt.hour < 9 || pt.hour >= 19;
            const isCurrent = radar?.current_hour === pt.hour;

            return (
              <div
                key={pt.hour}
                title={`${pt.hour}:00 - ${pt.stage_label} (Ceiling: ${pt.pbl_height_meters}m)`}
                className={`group relative rounded-lg h-full transition-all duration-200 cursor-pointer flex flex-col justify-end p-0.5 ${
                  isCurrent ? "ring-2 ring-cyan-400" : ""
                } ${
                  isSafe
                    ? "bg-gradient-to-t from-emerald-600 to-cyan-400 shadow-md shadow-emerald-500/20"
                    : isNocturnal
                    ? "bg-purple-900/80 border border-purple-700/60 hover:bg-purple-800"
                    : "bg-amber-600/70 border border-amber-500/40 hover:bg-amber-500"
                }`}
              >
                {/* Micro Height Fill Indicator */}
                <div
                  className="w-full bg-white/30 rounded-sm transition-all"
                  style={{ height: `${Math.round((pt.pbl_height_meters / 1050) * 100)}%` }}
                />
              </div>
            );
          })}
        </div>

        {/* Hour Axis Labels */}
        <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-300 font-mono mt-2 px-1 font-semibold">
          <span>00:00 (Trap)</span>
          <span>06:00</span>
          <span>10:00</span>
          <span className="text-emerald-500 font-bold">13:00 - 15:30 (Solar Peak)</span>
          <span>18:00 (Collapse)</span>
          <span>23:00</span>
        </div>
      </div>
    </div>
  );
}
