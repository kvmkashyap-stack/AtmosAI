"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Bot,
  Activity,
  Sun,
  Wrench,
  Radio,
  Sliders,
} from "lucide-react";
import LiveAQIWidget from "@/components/LiveAQIWidget";
import AgentChatConsole from "@/components/AgentChatConsole";
import SafeWindowTimeline from "@/components/SafeWindowTimeline";
import CorsiRosenthalBuilder from "@/components/CorsiRosenthalBuilder";
import ImpactCalculator from "@/components/ImpactCalculator";

export default function AgentPage() {
  const [activeCity, setActiveCity] = useState("Delhi");
  const [activeAQI, setActiveAQI] = useState(342);
  const [leftTab, setLeftTab] = useState<"radar" | "window" | "diy" | "impact">("radar");

  const leftTabs = [
    { id: "radar", name: "Live Smog Radar", icon: Radio },
    { id: "window", name: "Ventilation Window", icon: Sun },
    { id: "diy", name: "Corsi-Rosenthal Builder", icon: Wrench },
    { id: "impact", name: "Impact Simulator", icon: Activity },
  ];

  return (
    <div className="py-6 sm:py-8 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
              <Sparkles className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" />
              <span>Autonomous Defense Console</span>
            </span>
            <span className="text-xs text-slate-500">• Ground Sensor Telemetry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Atmos Agent Command Center
          </h1>
        </div>

        {/* Current Active Station Pill */}
        <div className="flex items-center gap-2">
          <div className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2 shadow-sm">
            <span>Station:</span>
            <strong className="text-cyan-600 dark:text-cyan-400 font-bold">{activeCity}</strong>
            <span className="text-slate-400">•</span>
            <span>AQI:</span>
            <strong className="text-purple-600 dark:text-purple-400 font-bold">{activeAQI}</strong>
          </div>
        </div>
      </div>

      {/* Horizontal Command Center: Side-by-Side Dual Pane Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Horizontal Pane (7 Cols on desktop): Interactive Atmospheric Tools & Sensors */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Tool Navigation Pill Bar */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-200/60 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-800 overflow-x-auto no-scrollbar">
            {leftTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = leftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setLeftTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    isActive
                      ? "bg-white dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 shadow-sm border border-slate-300 dark:border-cyan-400/40"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>

          {/* Active Left Tool Pane */}
          <div className="transition-all duration-300">
            {leftTab === "radar" && (
              <LiveAQIWidget
                onLocationChange={(loc, aqi) => {
                  setActiveCity(loc);
                  setActiveAQI(aqi);
                }}
              />
            )}

            {leftTab === "window" && (
              <SafeWindowTimeline city={activeCity} />
            )}

            {leftTab === "diy" && (
              <CorsiRosenthalBuilder />
            )}

            {leftTab === "impact" && (
              <ImpactCalculator initialAQI={activeAQI} />
            )}
          </div>
        </div>

        {/* Right Horizontal Pane (5 Cols on desktop): Real-Time Agent Intelligence & Tool Trace */}
        <div className="lg:col-span-5 sticky top-20">
          <AgentChatConsole activeLocation={activeCity} />
        </div>
      </div>
    </div>
  );
}
