"use client";

import React from "react";
import Link from "next/link";
import {
  User,
  GraduationCap,
  Mail,
  Sparkles,
  ArrowRight,
  Shield,
  Code2
} from "lucide-react";

function LinkedinIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
    </svg>
  );
}

export default function AboutPage() {
  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Developer Hero Card */}
      <div className="p-8 rounded-3xl bg-gradient-to-br from-[#101925] via-[#0B111B] to-[#05070B] border border-cyan-500/30 shadow-[0_0_50px_rgba(0,229,255,0.08)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 relative z-10">
          {/* Avatar Icon */}
          <div className="w-20 h-20 rounded-2xl bg-cyan-950/80 border-2 border-cyan-500/40 text-[#00E5FF] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(0,229,255,0.25)]">
            <User className="w-10 h-10" />
          </div>

          <div className="space-y-1.5 flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-cyan-950 text-[11px] font-mono text-cyan-300 border border-cyan-500/30 font-semibold">
              DEVELOPER & ARCHITECT
            </div>
            <h1 className="text-3xl font-extrabold font-['Space_Grotesk'] text-white">
              Chandhru M
            </h1>
            <p className="text-xs sm:text-sm text-cyan-300/90 font-mono">
              Computer Science Engineering Student & Full-Stack Web Developer
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono pt-1">
              <GraduationCap className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Sri Krishna College of Technology, Coimbatore</span>
            </div>
          </div>
        </div>

        {/* Contact Links */}
        <div className="pt-6 mt-6 border-t border-white/10 flex flex-wrap items-center gap-3">
          <a
            href="https://www.linkedin.com/in/chandhru-m"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B111B] border border-cyan-500/30 hover:border-cyan-400 text-xs font-mono text-white transition-colors"
          >
            <LinkedinIcon className="w-3.5 h-3.5 text-[#00E5FF]" />
            <span>LinkedIn Profile</span>
          </a>

          <a
            href="mailto:727824tucs044@skct.edu.in"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B111B] border border-cyan-500/30 hover:border-cyan-400 text-xs font-mono text-white transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-[#00E5FF]" />
            <span>727824tucs044@skct.edu.in</span>
          </a>
        </div>
      </div>

      {/* Developer Statement & Mission */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-['Space_Grotesk'] text-white border-b border-cyan-500/20 pb-2">
          Project Motivation & Engineering Vision
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          I developed VisionFlow AI to explore how modern computer vision and deep learning can bridge the gap between passive urban surveillance infrastructure and responsive smart mobility. Traditional municipal signal controllers in many developing cities rely on fixed timers or inductive loop detectors that frequently fail.
        </p>
        <p className="text-sm text-slate-300 leading-relaxed">
          By combining lightweight YOLOv8 models, multi-object tracking, and transparent delay-reduction algorithms, VisionFlow proves that commercial-grade traffic intelligence can run on cost-effective edge hardware without requiring multi-thousand dollar commercial sensor suites.
        </p>
      </section>

      {/* Institutional Affiliation */}
      <section className="p-6 rounded-2xl bg-[#0B111B] border border-white/10 space-y-3">
        <div className="flex items-center gap-2 text-white font-bold font-['Space_Grotesk'] text-base">
          <GraduationCap className="w-5 h-5 text-cyan-400" />
          <span>Sri Krishna College of Technology (SKCT), Coimbatore</span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Affiliated with Anna University, SKCT is an autonomous institution known for excellence in technical education, artificial intelligence research, and industry-oriented capstone projects.
        </p>
      </section>

      {/* Integrity Statement */}
      <div className="p-4 rounded-xl bg-[#101925] border border-white/5 text-[11px] font-mono text-slate-400 flex items-center gap-2">
        <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>
          Designed and Developed by Chandhru M. All models, APIs, and benchmarks presented in VisionFlow are genuinely implemented and verifiable.
        </span>
      </div>
    </div>
  );
}
