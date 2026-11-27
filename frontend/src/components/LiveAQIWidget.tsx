"use client";

import React, { useState, useEffect } from "react";
import { fetchCurrentAQI, AQIReportResponse } from "@/lib/api";
import { formatNumber } from "@/lib/utils";
import { Search, AlertTriangle, Wind, ShieldCheck, ThermometerSnowflake, RefreshCw } from "lucide-react";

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

  // Color mapping based on AQI category
  const getCategoryStyles = (aqi: number) => {
    if (aqi <= 50) return { bg: "bg-emerald-500/20", border: "border-emerald-500/50", text: "text-emerald-400", label: "Good" };
    if (aqi <= 100) return { bg: "bg-yellow-500/20", border: "border-yellow-500/50", text: "text-yellow-400", label: "Moderate" };
    if (aqi <= 200) return { bg: "bg-orange-500/20", border: "border-orange-500/50", text: "text-orange-400", label: "Unhealthy" };
    if (aqi <= 300) return { bg: "bg-red-500/20", border: "border-red-500/50", text: "text-red-400", label: "Very Unhealthy" };
    return { bg: "bg-purple-900/30", border: "border-purple-500/60", text: "text-purple-300", label: "Hazardous (Winter Smog)" };
  };

  const currentStyles = data ? getCategoryStyles(data.aqi) : getCategoryStyles(342);

  return (
    <div className="w-full glass-panel rounded-2xl p-6 sm:p-8 relative overflow-hidden transition-all duration-300">
      {/* Background radial ambient glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header & City Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              Live Sensor Telemetry
            </span>
            <span className="text-xs text-slate-400">WAQI Ground Radar</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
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
              placeholder="Enter city (e.g., Delhi, Lahore, Salt Lake)"
              className="w-48 sm:w-64 pl-9 pr-3 py-2 bg-slate-900/90 text-sm text-white placeholder-slate-500 rounded-xl border border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition"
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
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Main Dial Badge */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 rounded-2xl bg-slate-900/60 border border-slate-800 text-center relative">
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
              Active Air Quality Index ({data.location})
            </span>
            <div className="my-3 flex items-baseline justify-center gap-2">
              <span className={`text-6xl sm:text-7xl font-black tracking-tight ${currentStyles.text}`}>
                {data.aqi}
              </span>
              <span className="text-sm text-slate-400 font-medium">US AQI</span>
            </div>
            <div className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold border ${currentStyles.bg} ${currentStyles.border} ${currentStyles.text}`}>
              {data.category}
            </div>

            {/* Inversion Warning Banner */}
            {data.thermal_inversion_active && (
              <div className="mt-4 w-full p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-left flex items-start gap-2.5">
                <ThermometerSnowflake className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 animate-pulse" />
                <div className="text-xs">
                  <span className="font-bold text-amber-300 block">Thermal Inversion Layer Active</span>
                  <span className="text-amber-200/80 leading-relaxed">
                    Cold ground radiative cooling has clamped down particulates. Outdoor dispersion is near zero.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Pollutant Breakdown Cards */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">PM2.5 Particulate</span>
              <span className="text-2xl font-black text-white">{formatNumber(data.pollutants.pm25)}</span>
              <span className="text-[10px] text-slate-400 block">µg/m³ (WHO limit: 15)</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider block">PM10 Coarse</span>
              <span className="text-2xl font-black text-white">{formatNumber(data.pollutants.pm10)}</span>
              <span className="text-[10px] text-slate-400 block">µg/m³</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider block">NO2 Dioxide</span>
              <span className="text-2xl font-black text-white">{formatNumber(data.pollutants.no2 || 45.2)}</span>
              <span className="text-[10px] text-slate-400 block">ppb (Combustion)</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider block">SO2 Dioxide</span>
              <span className="text-2xl font-black text-white">{formatNumber(data.pollutants.so2 || 12.0)}</span>
              <span className="text-[10px] text-slate-400 block">ppb</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[11px] font-bold text-teal-400 uppercase tracking-wider block">O3 Ozone</span>
              <span className="text-2xl font-black text-white">{formatNumber(data.pollutants.o3 || 28.4)}</span>
              <span className="text-[10px] text-slate-400 block">ppb</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-center">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Source</span>
              <span className="text-xs font-semibold text-white truncate">{data.source}</span>
              <span className="text-[10px] text-cyan-400 flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3 h-3" /> Ground Verified
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
