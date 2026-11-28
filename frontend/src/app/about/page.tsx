"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ThermometerSnowflake, Heart, Activity, CheckCircle2, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-16">
      {/* Page Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
          <ThermometerSnowflake className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
          <span>The Science & Mission of AtmosAI</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Understanding the Winter Smog &{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-blue-500 dark:from-cyan-400 dark:to-blue-400">
            Thermal Inversion Crisis
          </span>
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
          Every winter, millions of families in cities across Asia, Europe, and the Americas breathe air equivalent to smoking 20 to 40 cigarettes a day. AtmosAI was built to transform passive suffering into proactive, scientifically verified defense.
        </p>
      </div>

      {/* Physics of Thermal Inversion */}
      <section className="glass-panel rounded-3xl p-8 sm:p-10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <ThermometerSnowflake className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Why Winter Smog is Different: The Inversion &ldquo;Lid&rdquo;</h2>
            <p className="text-xs text-purple-600 dark:text-purple-300 font-medium">Atmospheric Planetary Boundary Layer Dynamics</p>
          </div>
        </div>

        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
          Under normal summer conditions, warm air at the earth&apos;s surface rises into cooler upper air, carrying vehicle emissions and dust high into the troposphere to disperse naturally.
        </p>

        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
          During winter nights, the ground rapidly loses heat through long-wave radiation cooling. The air layer directly touching the ground becomes colder and denser than the air above it. This creates a <strong>thermal inversion</strong>—a rigid atmospheric &ldquo;lid&rdquo; clamped between 50 and 150 meters above ground level. All vehicular exhaust, biomass burning, and dust are trapped right where people live and breathe.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-purple-300 dark:border-purple-500/30">
            <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider block mb-1">Night & Early Morning Trap</span>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Boundary layer height: &lt; 100 meters. PM2.5 concentrations surge 3x to 5x above WHO safety guidelines. Windows must remain tightly sealed.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-cyan-300 dark:border-cyan-500/30">
            <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider block mb-1">Solar Noon Convective Window</span>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Between 13:00 and 15:30, solar radiation warms the surface, breaking the nocturnal inversion and expanding mixing height to 800+ meters—the only safe window for cross-ventilation.
            </p>
          </div>
        </div>
      </section>

      {/* The Human & Health Stakes */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel rounded-2xl p-6">
          <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-500 dark:text-red-400 flex items-center justify-center mb-4">
            <Heart className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Vulnerable Lungs</h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Toddlers and infants breathe 2x to 3x more air per kilogram of body weight than adults, depositing fine PM2.5 deep into developing alveoli.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-4">
            <Activity className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Berkeley Earth Equivalence</h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Exposure to 22 µg/m³ of PM2.5 over 24 hours delivers the carcinogen load of 1 full cigarette. At AQI 350+, a family inadvertently inhales 15+ cigarettes daily.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Open-Source Solutions</h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Clean air should not be a luxury. DIY Corsi-Rosenthal box fan filters with MERV-13 media deliver 450+ CFM CADR for under $50, outperforming expensive commercial purifiers.
          </p>
        </div>
      </section>

      {/* Call to Action Banner */}
      <div className="rounded-3xl p-8 sm:p-10 bg-gradient-to-r from-blue-900/20 via-slate-100 to-cyan-900/20 dark:from-blue-950/60 dark:to-cyan-950/60 border border-slate-200 dark:border-cyan-500/40 text-center space-y-5">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Ready to protect your home?
        </h2>
        <p className="text-slate-600 dark:text-slate-300 text-sm max-w-xl mx-auto">
          Explore our atmospheric defense agent to generate custom routines and indoor filtration hacks for your family.
        </p>
        <div>
          <Link
            href="/agent"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full font-bold text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 shadow-lg shadow-cyan-500/30 hover:scale-105 transition"
          >
            <Sparkles className="w-4 h-4" />
            <span>Explore Atmos Agent</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
