import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Wind, ShieldCheck, Activity } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-950/90 text-slate-600 dark:text-slate-400 text-sm py-12 relative z-10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand & Mission */}
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center overflow-hidden p-1 shadow-sm">
              <Image src="/logo.png" alt="AtmosAI Logo" width={32} height={32} className="object-contain" />
            </div>
            <span className="text-lg font-bold text-slate-900 dark:text-white tracking-wide">
              Atmos<span className="text-cyan-500 dark:text-cyan-400">AI</span>
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm max-w-md leading-relaxed">
            Empowering families and urban communities to conquer severe winter smog and nocturnal thermal inversion with real-time atmospheric science, low-emission daily routines, and verified indoor filtration engineering.
          </p>
          <div className="flex items-center gap-3 text-xs text-cyan-600 dark:text-cyan-300/80 pt-2">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" /> WCAG 2.1 AA Compliant
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" /> Open Environmental Science
            </span>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-slate-900 dark:text-white font-semibold text-xs uppercase tracking-wider mb-3">Navigation</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition">
                Home
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition">
                About the Crisis
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition">
                How It Works
              </Link>
            </li>
            <li>
              <Link href="/agent" className="text-cyan-600 dark:text-cyan-400 font-semibold hover:underline">
                Explore Agent
              </Link>
            </li>
          </ul>
        </div>

        {/* Verified Science */}
        <div>
          <h4 className="text-slate-900 dark:text-white font-semibold text-xs uppercase tracking-wider mb-3">Verified Science</h4>
          <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
            <li>Live Ground Telemetry Network</li>
            <li>Berkeley Earth Inhalation Formula</li>
            <li>Corsi-Rosenthal Box Fan CADR Specs</li>
            <li>Diurnal Boundary Layer Physics</li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-slate-200 dark:border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
        <p>© 2026 AtmosAI. Clean Air & Atmospheric Intelligence.</p>
        <p className="flex items-center gap-1 mt-2 sm:mt-0 text-cyan-600 dark:text-cyan-400 font-medium">
          Public Access • Open Tools • Zero Friction
        </p>
      </div>
    </footer>
  );
}
