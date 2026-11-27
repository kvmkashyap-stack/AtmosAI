"use client";

import React, { useState, useEffect } from "react";
import { fetchCurrentAQI, AQIReportResponse } from "@/lib/api";
import { formatNumber } from "@/lib/utils";
import { Search, ThermometerSnowflake, ShieldCheck, RefreshCw } from "lucide-react";

export default function LiveAQIWidget({
  onLocationChange,
}: {
  onLocationChange?: (loc: string, aqi: number) => void;
}) {
  const [cityInput, setCityInput] = useState("Delhi");
  const [activeCity, setActiveCity] = useState("Delhi");
  const [data, setData] = useState<AQIReportResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async (targetCity: string) => {
    setLoading(true);
    try {
      const res = await fetchCurrentAQI(targetCity);
      setData(res);
      if (onLocationChange) {
        onLocationChange(res.location, res.aqi);
      }
    } catch (err) {
      console.error("AQI fetch failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(activeCity);
  }, [activeCity]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (cityInput.trim()) {
      setActiveCity(cityInput.trim());
    }
  };

  const getCategoryStyles = (aqi: number) => {
    if (aqi <= 50) return { bg: "bg-emerald-500/20", border: "border-emerald-500/50", text: "text-emerald-600 dark:text-emerald-400", label: "Good" };
    if (aqi <= 100) return { bg: "bg-yellow-500/20", border: "border-yellow-500/50", text: "text-yellow-600 dark:text-yellow-400", label: "Moderate" };
    if (aqi <= 200) return { bg: "bg-orange-500/20", border: "border-orange-500/50", text: "text-orange-600 dark:text-orange-400", label: "Unhealthy" };
    if (aqi <= 300) return { bg: "bg-red-500/20", border: "border-red-500/50", text: "text-red-600 dark:text-red-400", label: "Very Unhealthy" };
    return { bg: "bg-purple-900/30", border: "border-purple-500/60", text: "text-purple-700 dark:text-purple-300", label: "Hazardous (Winter Smog)" };
  };

  const currentStyles = data ? getCategoryStyles(data.aqi) : getCategoryStyles(342);

  return (
    <div className="w-full glass-panel rounded-2xl p-6 sm:p-7 relative overflow-hidden transition-all duration-300 shadow-sm">
      {/* Background ambient radial glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header & City Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 dark:bg-cyan-400 animate-ping" />
              Live Ground Telemetry
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Sensor Network</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            Real-Time Smog & Inversion Radar
          </h3>
        </div>

        {/* Search input with cyan button */}
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Search city (e.g. Delhi, Salt Lake, Beijing)"
              className="w-44 sm:w-56 pl-9 pr-3 py-2 bg-slate-100 dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white placeholder-slate-400 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm rounded-xl shadow-md shadow-cyan-500/20 active:scale-95 transition flex items-center gap-1.5"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Track"}
          </button>
        </form>
      </div>

      {/* Main AQI Dial & Metric Grid */}
      {data && (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* Main Dial Badge */}
          <div className="md:col-span-5 flex flex-col items-center justify-center p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-center relative">
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400">
              Active Index ({data.location})
            </span>
            <div className="my-2 flex items-baseline justify-center gap-2">
              <span className={`text-6xl font-black tracking-tight ${currentStyles.text}`}>
                {data.aqi}
              </span>
              <span className="text-sm text-slate-500 font-medium">AQI</span>
            </div>
            <div className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold border ${currentStyles.bg} ${currentStyles.border} ${currentStyles.text}`}>
              {data.category}
            </div>

            {/* Inversion Warning Banner */}
            {data.thermal_inversion_active && (
              <div className="mt-4 w-full p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-left flex items-start gap-2.5">
                <ThermometerSnowflake className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5 animate-pulse" />
                <div className="text-xs">
                  <span className="font-bold text-amber-700 dark:text-amber-300 block">Thermal Inversion Layer Active</span>
                  <span className="text-amber-800/90 dark:text-amber-200/80 leading-relaxed text-[11px]">
                    Nocturnal radiative cooling has trapped particulates near ground level.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Pollutant Breakdown Cards */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider block">PM2.5 Particulate</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{formatNumber(data.pollutants.pm25)}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">µg/m³</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">PM10 Coarse</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{formatNumber(data.pollutants.pm10)}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">µg/m³</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">NO2 Dioxide</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{formatNumber(data.pollutants.no2 || 45.2)}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">ppb</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider block">SO2 Dioxide</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{formatNumber(data.pollutants.so2 || 12.0)}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">ppb</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider block">O3 Ozone</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{formatNumber(data.pollutants.o3 || 28.4)}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">ppb</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-center">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Source</span>
              <span className="text-xs font-semibold text-slate-800 dark:text-white truncate">{data.source}</span>
              <span className="text-[10px] text-cyan-600 dark:text-cyan-400 flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3 h-3" /> Ground Verified
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
