import React from "react";
import Link from "next/link";
import { Sparkles, Radio, Users, Cpu, ArrowRight, Activity } from "lucide-react";

export default function HowItWorksPage() {
  const steps = [
    {
      num: "01",
      icon: Radio,
      title: "Real-Time Ground Telemetry & Diurnal Inversion Engine",
      description:
        "Queries live sensors across the global WAQI network for PM2.5, PM10, NO2, and SO2. Concurrently calculates local planetary boundary layer mixing height and diurnal solar elevation to detect active nocturnal thermal inversions.",
      color: "from-cyan-400 to-blue-500",
      badge: "Physics + Telemetry",
    },
    {
      num: "02",
      icon: Users,
      title: "Zero-Friction Family & Housing Profiler",
      description:
        "No login walls or authentication barriers. Simply specify family risk factors (infants, asthmatics, seniors), housing envelope (apartment vs standalone), and transit modes to tailor calculations instantly.",
      color: "from-blue-500 to-indigo-500",
      badge: "Public Access",
    },
    {
      num: "03",
      icon: Cpu,
      title: "Autonomous Decision & Deterministic Tool Execution",
      description:
        "Executes a dedicated multi-agent pipeline: Ground Telemetry -> Family Vulnerability -> Routine Optimizer -> Indoor Air Quality Engineering -> Impact Quantifier. Real tools execute reliable formulas—never hallucinating numbers.",
      color: "from-indigo-500 to-purple-500",
      badge: "Multi-Agent System",
    },
    {
      num: "04",
      icon: Activity,
      title: "Verified Action & Berkeley Earth Impact Equations",
      description:
        "Outputs step-by-step DIY Corsi-Rosenthal filter plans, daylight safe ventilation schedules, and computes exact pulmonary particulate mass saved, cigarette equivalents averted, and community CO2 mitigation.",
      color: "from-purple-500 to-cyan-400",
      badge: "Direct Impact",
    },
  ];

  return (
    <div className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-16">
      {/* Page Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
          <Cpu className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
          <span>System Architecture & Pipeline</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          How AtmosAI Works: From Atmospheric Physics to{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-blue-600 dark:from-cyan-400 dark:to-blue-400">
            Actionable Defense
          </span>
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
          AtmosAI connects live environmental sensors with atmospheric boundary-layer physics and a multi-agent decision engine.
        </p>
      </div>

      {/* Step by Step Pipeline Cards */}
      <div className="space-y-6">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div
              key={idx}
              className="glass-panel glass-panel-hover rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start gap-6 relative overflow-hidden"
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center shrink-0">
                <Icon className="w-7 h-7 text-cyan-600 dark:text-cyan-400" />
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-extrabold text-cyan-600 dark:text-cyan-400 tracking-wider">
                    STEP {step.num}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                    {step.badge}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{step.title}</h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Call to Action Banner */}
      <div className="rounded-3xl p-8 sm:p-10 bg-gradient-to-r from-cyan-900/10 via-slate-100 to-blue-900/10 dark:from-cyan-950/70 dark:via-slate-900 dark:to-blue-950/70 border border-cyan-500/40 text-center space-y-5">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          See the Agent Pipeline in Action
        </h2>
        <p className="text-slate-600 dark:text-slate-300 text-sm max-w-xl mx-auto">
          Test real live city queries, configure your home parameters, and see the verified tool execution trace live in the workspace.
        </p>
        <div>
          <Link
            href="/agent"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full font-bold text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 shadow-lg shadow-cyan-500/25 hover:scale-105 transition"
          >
            <Sparkles className="w-4 h-4" />
            <span>Explore Agent</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
