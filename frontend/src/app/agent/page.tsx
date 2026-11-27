"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Bot,
  Sun,
  Wrench,
  Activity,
  Layers,
  Radio,
  MapPin,
} from "lucide-react";
import LiveAQIWidget from "@/components/LiveAQIWidget";
import AgentChatConsole from "@/components/AgentChatConsole";
import SafeWindowTimeline from "@/components/SafeWindowTimeline";
import CorsiRosenthalBuilder from "@/components/CorsiRosenthalBuilder";
import ImpactCalculator from "@/components/ImpactCalculator";
import AtmosphericMap from "@/components/AtmosphericMap";

export default function AgentPage() {
  const [activeCity, setActiveCity] = useState("Delhi");
  const [activeAQI, setActiveAQI] = useState<number | null>(null);
  const [rightPanelTab, setRightPanelTab] = useState<"radar" | "map" | "diy" | "impact">("radar");

  return (
    <div className="py-6 sm:py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
              <Sparkles className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" />
              <span>Atmos Control Center</span>
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">• Real-Time Inversion Defense</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Autonomous Atmospheric Agent & Live Radar
          </h1>
        </div>

        {/* Quick Station Badge */}
        <div className="flex items-center gap-2">
          <div className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
            Active Station: <strong className="text-cyan-600 dark:text-cyan-400">{activeCity}</strong> (AQI: <strong className="text-purple-600 dark:text-purple-300">{activeAQI !== null ? activeAQI : "Live..."}</strong>)
          </div>
        </div>
      </div>

      {/* Horizontal Side-by-Side Control Center Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Full-Height Agent Chat Console (~58% Width) */}
        <div className="lg:col-span-7 w-full">
          <AgentChatConsole activeLocation={activeCity} />
        </div>

        {/* Right Column: Ground Telemetry, Safe Window & Engineering Tools (~42% Width) */}
        <div className="lg:col-span-5 w-full space-y-4">
          {/* Quick Deck Switcher */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => setRightPanelTab("radar")}
              className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                rightPanelTab === "radar"
                  ? "bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Ground Radar</span>
            </button>

            <button
              type="button"
              onClick={() => setRightPanelTab("map")}
              className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                rightPanelTab === "map"
                  ? "bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Live Map</span>
            </button>

            <button
              type="button"
              onClick={() => setRightPanelTab("diy")}
              className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                rightPanelTab === "diy"
                  ? "bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>DIY Filter CADR</span>
            </button>

            <button
              type="button"
              onClick={() => setRightPanelTab("impact")}
              className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                rightPanelTab === "impact"
                  ? "bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Impact Math</span>
            </button>
          </div>

          {/* Right Panel Selected Content */}
          <div className="space-y-4">
            {rightPanelTab === "radar" && (
              <>
                <LiveAQIWidget
                  onLocationChange={(loc, aqi) => {
                    setActiveCity(loc);
                    setActiveAQI(aqi);
                  }}
                />
                <SafeWindowTimeline city={activeCity} />
              </>
            )}

            {rightPanelTab === "map" && (
              <AtmosphericMap
                initialCity={activeCity}
                heightClass="h-[520px]"
                onSelectCity={(loc, aqi) => {
                  setActiveCity(loc);
                  setActiveAQI(aqi);
                }}
              />
            )}

            {rightPanelTab === "diy" && (
              <CorsiRosenthalBuilder />
            )}

            {rightPanelTab === "impact" && (
              <ImpactCalculator initialAQI={activeAQI || undefined} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
