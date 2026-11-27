import React from "react";
import Link from "next/link";
import { Wind, Heart, ShieldCheck, Activity } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950/90 text-slate-400 text-sm py-12 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand & Mission */}
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
              <Wind className="w-4 h-4 text-cyan-400" />
            </div>
            <span className="text-lg font-bold text-white tracking-wide">
              Atmos<span className="text-cyan-400">AI</span>
            </span>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm max-w-md leading-relaxed">
            Google Build with AI Hackathon 2026. Empowering vulnerable families and urban communities to conquer severe winter smog and nocturnal thermal inversion with real-time atmospheric science and Gemini-powered LangGraph multi-agent workflows.
          </p>
          <div className="flex items-center gap-3 text-xs text-cyan-300/80 pt-2">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> WCAG 2.1 AA Compliant
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-blue-400" /> Berkeley Earth Equivalence Model
            </span>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Navigation</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/" className="hover:text-cyan-400 transition">
                Live Smog Radar
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-cyan-400 transition">
                Thermal Inversion Science
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="hover:text-cyan-400 transition">
                Multi-Agent Architecture
              </Link>
            </li>
            <li>
              <Link href="/agent" className="text-cyan-400 font-medium hover:underline">
                Explore Atmos (Live Agent)
              </Link>
            </li>
          </ul>
        </div>

        {/* Scientific & Impact Sources */}
        <div>
          <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Verified Science</h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>World Air Quality Index (WAQI Live)</li>
            <li>Berkeley Earth Inhalation Formula</li>
            <li>Corsi-Rosenthal Box Fan CADR Specs</li>
            <li>Diurnal Boundary Layer Physics</li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
        <p>© 2026 AtmosAI. Built for Google Build with AI Hackathon. Open Science & Clean Air.</p>
        <p className="flex items-center gap-1 mt-2 sm:mt-0 text-cyan-400">
          Public Access • Direct Execution • Zero Friction
        </p>
      </div>
    </footer>
  );
}
