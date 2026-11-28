"use client";

import React, { useState, useEffect, useCallback } from "react";
import { fetchCurrentAQI, AQIReportResponse } from "@/lib/api";
import { formatNumber } from "@/lib/utils";
import { Search, ShieldCheck, ThermometerSnowflake, RefreshCw } from "lucide-react";

export default function LiveAQIWidget({
  onLocationChange,
}: {
  onLocationChange?: (loc: string, aqi: number, pm25?: number) => void;
}) {
  const [cityInput, setCityInput] = useState("Delhi");
  const [activeCity, setActiveCity] = useState("Delhi");
  const [data, setData] = useState<AQIReportResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async (targetCity: string) => {
    setLoading(true);
    try {
      const res = await fetchCurrentAQI(targetCity);
      setData(res);
      if (onLocationChange) {
        onLocationChange(res.location, res.aqi, res.pollutants?.pm25);
      }
    } catch (err) {
      console.error("AQI fetch failed:", err);
    } finally {
      setLoading(false);
    }
  }, [onLocationChange]);

  useEffect(() => {
    loadData(activeCity);
  }, [activeCity, loadData]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (cityInput.trim()) {
      setActiveCity(cityInput.trim());
    }
  };

  const getCategoryStyles = (aqi: number) => {
    if (aqi <= 50) return { bg: "bg-emerald-500/20", border: "border-emerald-500/50", text: "text-emerald-500 dark:text-emerald-400", label: "Good" };
    if (aqi <= 100) return { bg: "bg-yellow-500/20", border: "border-yellow-500/50", text: "text-yellow-600 dark:text-yellow-400", label: "Moderate" };
    if (aqi <= 200) return { bg: "bg-orange-500/20", border: "border-orange-500/50", text: "text-orange-500 dark:text-orange-400", label: "Unhealthy" };
    if (aqi <= 300) return { bg: "bg-red-500/20", border: "border-red-500/50", text: "text-red-500 dark:text-red-400", label: "Very Unhealthy" };
    return { bg: "bg-purple-900/30", border: "border-purple-500/60", text: "text-purple-600 dark:text-purple-300", label: "Hazardous" };
  };

  const currentStyles = data ? getCategoryStyles(data.aqi) : getCategoryStyles(50);

  return (
    <div className="w-full glass-panel rounded-2xl p-5 sm:p-6 relative overflow-hidden transition-all duration-300">
      {/* Header & City Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              Live Sensor Telemetry
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1">
            Ground Smog Radar
          </h3>
        </div>

        {/* Search input with cyan button */}
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              id="aqi-city-search"
              type="text"
              aria-label="Search city for smog radar"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Search city..."
              className="w-36 sm:w-48 pl-9 pr-3 py-1.5 bg-slate-100 dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder-slate-400 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-cyan-400 outline-none transition"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            aria-label="Track live city air quality telemetry"
            className="px-3.5 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-sm active:scale-95 transition flex items-center gap-1 focus:ring-2 focus:ring-cyan-400 focus:outline-none"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : "Track"}
          </button>
        </form>
      </div>

      {/* Main AQI Dial & Metric Grid */}
      {data && (
        <div className="mt-4 space-y-4">
          {/* Main Dial Badge */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400 block">
                {data.location} Air Quality Index
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className={`text-4xl sm:text-5xl font-black tracking-tight ${currentStyles.text}`}>
                  {data.aqi}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">US AQI</span>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold border ${currentStyles.bg} ${currentStyles.border} ${currentStyles.text}`}>
              {data.category}
            </div>
          </div>

          {/* Inversion Warning Banner */}
          {data.thermal_inversion_active && (
            <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-left flex items-start gap-2.5">
              <ThermometerSnowflake className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5 animate-pulse" />
              <div className="text-xs">
                <span className="font-bold text-amber-700 dark:text-amber-300 block">Thermal Inversion Layer Active</span>
                <span className="text-amber-800/80 dark:text-amber-200/80 text-[11px] leading-tight block">
                  Ground radiative cooling has trapped particulates below 100m. Keep windows closed.
                </span>
              </div>
            </div>
          )}

          {/* Pollutant Breakdown Cards */}
          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider block">PM2.5</span>
              <span className="text-lg font-black text-slate-900 dark:text-white">{formatNumber(data.pollutants.pm25)}</span>
              <span className="text-[9px] text-slate-500 dark:text-slate-400 block font-medium">µg/m³</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">PM10</span>
              <span className="text-lg font-black text-slate-900 dark:text-white">{formatNumber(data.pollutants.pm10)}</span>
              <span className="text-[9px] text-slate-500 dark:text-slate-400 block font-medium">µg/m³</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">NO2</span>
              <span className="text-lg font-black text-slate-900 dark:text-white">{formatNumber(data.pollutants.no2 || 45.2)}</span>
              <span className="text-[9px] text-slate-500 dark:text-slate-400 block font-medium">ppb</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
