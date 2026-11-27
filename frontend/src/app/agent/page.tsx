"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Bot,
  Activity,
  Sun,
  Wrench,
  Layers,
  ShieldAlert,
  Wind,
  CheckCircle2,
} from "lucide-react";
import LiveAQIWidget from "@/components/LiveAQIWidget";
import AgentChatConsole from "@/components/AgentChatConsole";
import SafeWindowTimeline from "@/components/SafeWindowTimeline";
import CorsiRosenthalBuilder from "@/components/CorsiRosenthalBuilder";
import ImpactCalculator from "@/components/ImpactCalculator";

export default function AgentPage() {
  const [activeCity, setActiveCity] = useState("Delhi");
  const [activeAQI, setActiveAQI] = useState(342);
  const [activeTab, setActiveTab] = useState<"chat" | "window" | "diy" | "impact">("chat");

  const tabs = [
    { id: "chat", name: "Gemini LangGraph Agent", icon: Bot, badge: "Live AI" },
    { id: "window", name: "Daylight Ventilation Window", icon: Sun, badge: "Physics" },
    { id: "diy", name: "DIY Corsi-Rosenthal Builder", icon: Wrench, badge: "Aerosol Eng" },
    { id: "impact", name: "Direct Impact Simulator", icon: Activity, badge: "Berkeley Earth" },
  ];

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Explore Atmos Workspace</span>
            </span>
            <span className="text-xs text-slate-400">• Full Public Access</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Autonomous Atmospheric Defense Console
          </h1>
        </div>

        {/* Quick Station Indicator */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300">
            Current Station: <strong className="text-cyan-400">{activeCity}</strong> (AQI: <strong className="text-purple-300">{activeAQI}</strong>)
          </div>
        </div>
      </div>

      {/* Live Ground Radar Banner */}
      <LiveAQIWidget
        onLocationChange={(loc, aqi) => {
          setActiveCity(loc);
          setActiveAQI(aqi);
        }}
      />

      {/* Tab Selector Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar border-b border-slate-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                isActive
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-lg shadow-cyan-500/20"
                  : "bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800"
              }`}
            >
              <Icon className="w-4 h-4 text-cyan-400" />
              <span>{tab.name}</span>
              <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-full ${
                isActive ? "bg-cyan-400 text-slate-950 font-black" : "bg-slate-800 text-slate-400"
              }`}>
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Panes */}
      <div className="transition-all duration-300">
        {activeTab === "chat" && (
          <div className="space-y-6">
            <AgentChatConsole activeLocation={activeCity} />
          </div>
        )}

        {activeTab === "window" && (
          <div className="space-y-6">
            <SafeWindowTimeline city={activeCity} />
          </div>
        )}

        {activeTab === "diy" && (
          <div className="space-y-6">
            <CorsiRosenthalBuilder />
          </div>
        )}

        {activeTab === "impact" && (
          <div className="space-y-6">
            <ImpactCalculator initialAQI={activeAQI} />
          </div>
        )}
      </div>
    </div>
  );
}
