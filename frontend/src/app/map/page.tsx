"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Sparkles,
  Layers,
  Radio,
  ShieldCheck,
  ThermometerSnowflake,
  Wind,
  ArrowRight,
} from "lucide-react";
import AtmosphericMap from "@/components/AtmosphericMap";

export default function MapPage() {
  const [selectedCity, setSelectedCity] = useState("Delhi");
  const [selectedAQI, setSelectedAQI] = useState<number>(120);

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30 mb-3">
            <Radio className="w-3.5 h-3.5 text-cyan-500 animate-pulse" />
            <span>Planetary Live Telemetry</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Live Atmospheric Radar & Smog Map
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 max-w-2xl leading-relaxed">
            Explore live ground station telemetry, nocturnal thermal inversion layers, and pinpoint real-time air quality anywhere in the world using interactive map pointers and city search.
          </p>
        </div>

        {/* Selected City Callout & Direct CTA to Agent */}
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-right">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Selected Location</div>
            <div className="text-base font-extrabold text-slate-900 dark:text-white">
              {selectedCity} <span className="text-cyan-500">({selectedAQI} AQI)</span>
            </div>
          </div>

          <Link
            href="/agent"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 via-cyan-300 to-blue-400 hover:from-cyan-300 hover:to-blue-300 shadow-lg shadow-cyan-500/25 hover:shadow-cyan-400/40 hover:scale-[1.02] active:scale-[0.98] transition"
          >
            <span>Analyze with Agent</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Main Interactive Atmospheric Map */}
      <AtmosphericMap
        initialCity="Delhi"
        heightClass="h-[650px]"
        onSelectCity={(city, aqi) => {
          setSelectedCity(city);
          setSelectedAQI(aqi);
        }}
      />

      {/* Atmospheric Insights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-500">
            <MapPin className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Precision Live Pointer</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Click anywhere on the globe or use your device&apos;s live GPS to drop a high-precision telemetry pointer. The radar automatically hooks into the nearest ground station.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
            <ThermometerSnowflake className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Diurnal Inversion Detection</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Identifies nocturnal ground cooling traps where radiative heat loss creates an atmospheric ceiling, trapping PM2.5 within 120m of urban ground levels.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Direct Agent Integration</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Every location pinpointed on the map instantly connects with the Atmos autonomous agent to calculate safe window hours, family filtration, and avoided pulmonary dosage.
          </p>
        </div>
      </div>
    </div>
  );
}
