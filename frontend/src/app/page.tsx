"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Sparkles,
  Wind,
  ShieldAlert,
  Layers,
  ArrowRight,
  Sun,
  Activity,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import LiveAQIWidget from "@/components/LiveAQIWidget";
import DiurnalInversionRadar from "@/components/DiurnalInversionRadar";
import VirtualIAQTwin from "@/components/VirtualIAQTwin";
import SafeWindowTimeline from "@/components/SafeWindowTimeline";

export default function HomePage() {
  const [selectedCity, setSelectedCity] = useState("Delhi");
  const [currentPM25, setCurrentPM25] = useState(108.0);

  return (
    <div className="flex flex-col gap-16 sm:gap-24 pb-20">
      {/* Hero Section: Live Motion & Atmospheric Poster */}
      <section className="relative pt-12 sm:pt-20 pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full text-center">
        {/* Glowing atmospheric orb backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] sm:w-[750px] h-[350px] sm:h-[450px] bg-gradient-to-tr from-cyan-500/20 via-blue-600/15 to-transparent rounded-full blur-[110px] pointer-events-none -z-10" />

        {/* Logo Emblem Visual Anchor */}
        <div className="flex justify-center mb-6">
          <div className="relative group p-1.5 rounded-3xl bg-gradient-to-tr from-cyan-400/40 via-blue-500/20 to-emerald-400/30 shadow-2xl shadow-cyan-500/20 backdrop-blur-md transition-transform duration-300 hover:scale-105">
            <div className="bg-white/95 dark:bg-slate-950/90 rounded-[22px] p-2.5 flex items-center justify-center">
              <Image
                src="/logo.png"
                alt="AtmosAI Emblem"
                width={84}
                height={84}
                className="object-contain drop-shadow-md"
                priority
              />
            </div>
          </div>
        </div>

        {/* Live Status Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-cyan-500/40 text-cyan-600 dark:text-cyan-300 shadow-md mb-6 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>Autonomous Atmospheric Defense Platform</span>
          <span className="text-slate-400 dark:text-slate-500">•</span>
          <span className="text-slate-700 dark:text-white">Active Clean Air Intelligence</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 dark:text-white max-w-5xl mx-auto leading-[1.1]">
          Conquer Severe Winter Smog with{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-cyan-400 to-blue-500 dark:from-cyan-300 dark:via-cyan-400 dark:to-blue-400 text-glow-cyan">
            Atmospheric Intelligence
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg lg:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed font-normal">
          When nocturnal thermal inversion traps hazardous toxic smog over your city, AtmosAI guides your family with real-time diurnal physics, tailored low-emission routines, and verified open-source indoor air filtration.
        </p>

        {/* Primary Call to Action Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/agent"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full text-base font-extrabold text-slate-950 bg-gradient-to-r from-cyan-400 via-cyan-300 to-blue-400 shadow-xl shadow-cyan-500/30 hover:shadow-cyan-400/50 hover:scale-[1.03] active:scale-[0.98] transition-all duration-200"
          >
            <Sparkles className="w-5 h-5 fill-current" />
            <span>Explore the Agent</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>

          <Link
            href="/map"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full text-base font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-white/80 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-cyan-400/50 transition backdrop-blur-md"
          >
            <MapPin className="w-4 h-4 text-cyan-500" />
            <span>Live Smog Map</span>
          </Link>

          <Link
            href="/how-it-works"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full text-base font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-white/80 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-cyan-400/50 transition backdrop-blur-md"
          >
            <span>How It Works</span>
          </Link>
        </div>

        {/* Quick Solution Ticker */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
          <div className="p-3">
            <span className="text-2xl font-black text-cyan-600 dark:text-cyan-300 block">13:00 - 15:30</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Daylight Ventilation Window</span>
          </div>
          <div className="p-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white block">90% PM2.5</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Blocked via MERV-13 Filtration</span>
          </div>
          <div className="p-3">
            <span className="text-2xl font-black text-cyan-600 dark:text-cyan-300 block">Berkeley Earth</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Cigarette Equivalence Math</span>
          </div>
          <div className="p-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white block">100% Free</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Public & Open Access</span>
          </div>
        </div>
      </section>

      {/* Live Ground Radar */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <LiveAQIWidget
          onLocationChange={(loc, aqi, pm25) => {
            setSelectedCity(loc);
            if (pm25 !== undefined && pm25 > 0) setCurrentPM25(pm25);
          }}
        />
      </section>

      {/* USP 1: Live Diurnal Thermal Inversion Radar & Convective Window Countdown */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <DiurnalInversionRadar city={selectedCity} />
      </section>

      {/* USP 2: Virtual Indoor Air Quality (IAQ) Twin Simulator */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <VirtualIAQTwin outdoorPM25={currentPM25} outdoorCity={selectedCity} />
      </section>

      {/* High-Impact Feature Grid with Direct "Explore the Agent" CTAs */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            Engineered For Severe Smog
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
            Beyond Generic AQI Alerts: Direct Actionable Protection
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400 text-sm sm:text-base">
            Generic weather apps tell you the air is bad. AtmosAI gives your family the exact physics, schedule, and open-source tools to stay safe.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <div className="glass-panel glass-panel-hover rounded-2xl p-7 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-500 dark:text-cyan-400 mb-5">
                <Sun className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Diurnal Inversion Physics</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Tracks nocturnal radiative ground cooling. Informs you precisely when the thermal inversion clamps particulates down and when convective solar mixing opens the safe daylight window.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              <Link href="/agent" className="inline-flex items-center text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 gap-1">
                <span>Test in Agent Console</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="glass-panel glass-panel-hover rounded-2xl p-7 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-500 dark:text-blue-400 mb-5">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Corsi-Rosenthal DIY Filters</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Step-by-step assembly calculator for $50 box-fan filtration systems delivering 450+ CFM clean air rate—outperforming commercial purifiers at a fraction of the cost.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              <Link href="/agent" className="inline-flex items-center text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 gap-1">
                <span>Launch Filter Simulator</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="glass-panel glass-panel-hover rounded-2xl p-7 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-500 dark:text-purple-400 mb-5">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Quantified Impact & Cigarettes</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Converts inhaled microgram reductions into Berkeley Earth cigarette equivalence and community CO2 mitigation, giving users clear validation of their daily choices.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              <Link href="/agent" className="inline-flex items-center text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 gap-1">
                <span>Calculate Your Impact</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Floating CTA Banner */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="relative rounded-3xl p-8 sm:p-12 overflow-hidden bg-gradient-to-r from-blue-900/20 via-slate-100 to-cyan-900/20 dark:from-blue-950/70 dark:via-slate-900 dark:to-cyan-950/70 border border-slate-200 dark:border-cyan-500/40 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30 mb-4">
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" />
            No Account Needed • Immediate Public Access
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white max-w-2xl">
            Protect Your Family From Severe Smog Right Now
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base max-w-xl mt-3">
            Connect directly with our atmospheric agent to generate a tailored defense protocol and schedule for your home.
          </p>
          <div className="mt-8">
            <Link
              href="/agent"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full text-base font-extrabold text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 shadow-xl shadow-cyan-500/30 hover:scale-105 transition"
            >
              <Sparkles className="w-5 h-5 fill-current" />
              <span>Explore Atmos Agent</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
