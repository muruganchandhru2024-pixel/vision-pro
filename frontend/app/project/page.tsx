"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Cpu,
  Layers,
  Database,
  Shield,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  BookOpen,
  User,
  Activity,
  Code2,
  FileText
} from "lucide-react";

export default function ProjectCaseStudyPage() {
  const [recruiterMode, setRecruiterMode] = useState<boolean>(false);

  return (
    <div className={`flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 ${recruiterMode ? "recruiter-view" : ""}`}>
      {/* Top Banner & Recruiter Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/30">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-400">
              Technical Case Study & Portfolio
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-950 text-amber-300 border border-amber-500/30 font-semibold">
              ACADEMIC CAPSTONE
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-['Space_Grotesk'] text-white mt-1">
            The Engineering Behind VisionFlow
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Designed & Developed by <b className="text-white">Chandhru M</b> • Sri Krishna College of Technology, Coimbatore
          </p>
        </div>

        {/* Recruiter Mode Toggle Button */}
        <button
          onClick={() => setRecruiterMode(!recruiterMode)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-mono transition-all ${
            recruiterMode
              ? "bg-amber-500 text-black border-amber-400 font-bold shadow-[0_0_20px_rgba(245,158,11,0.4)]"
              : "bg-[#101925] border-cyan-500/40 text-cyan-300 hover:border-cyan-400"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>{recruiterMode ? "RECRUITER MODE: ACTIVE" : "ENABLE RECRUITER MODE"}</span>
        </button>
      </div>

      {/* Recruiter Mode Executive Summary Box (Shown when active) */}
      {recruiterMode && (
        <div className="p-6 rounded-2xl bg-[#101925] border-2 border-amber-500/60 space-y-4">
          <div className="flex items-center gap-2 text-amber-400 text-sm font-bold font-mono">
            <CheckCircle2 className="w-5 h-5" />
            <span>EXECUTIVE SUMMARY FOR ENGINEERING RECRUITERS & EVALUATORS</span>
          </div>
          <p className="text-xs text-slate-200 leading-relaxed font-sans">
            VisionFlow AI is a production-oriented intelligent traffic monitoring system built to solve passive CCTV under-utilization in municipal road corridors. It replaces manual surveys with real-time YOLOv8 object detection, ByteTrack-compatible trajectory tracking, line-crossing counting, explainable congestion scoring, and dynamic traffic signal split optimization.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 rounded-lg bg-[#05070B] border border-white/10">
              <div className="text-slate-500 text-[10px]">CORE AI MODEL</div>
              <div className="text-white font-bold">Ultralytics YOLOv8n</div>
            </div>
            <div className="p-3 rounded-lg bg-[#05070B] border border-white/10">
              <div className="text-slate-500 text-[10px]">INFERENCE SPEED</div>
              <div className="text-emerald-400 font-bold">28+ FPS (GPU) / ~2 FPS (CPU)</div>
            </div>
            <div className="p-3 rounded-lg bg-[#05070B] border border-white/10">
              <div className="text-slate-500 text-[10px]">BACKEND STACK</div>
              <div className="text-white font-bold">FastAPI + SQLAlchemy</div>
            </div>
            <div className="p-3 rounded-lg bg-[#05070B] border border-white/10">
              <div className="text-slate-500 text-[10px]">FRONTEND STACK</div>
              <div className="text-white font-bold">Next.js 16 + Three.js</div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 1: PROBLEM STATEMENT & MOTIVATION */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-['Space_Grotesk'] text-white border-b border-cyan-500/20 pb-2">
          1. Problem Statement & Motivation
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          Urban traffic congestion in rapidly expanding metropolises causes excessive commuter delays, fuel wastage, and carbon emissions. While cities install thousands of CCTV cameras, <b>over 95% of this video footage remains completely passive</b>—reviewed only after collisions or crimes occur. Conventional traffic lights run on rigid fixed-timer schedules (e.g., 30s East-West, 30s North-South) regardless of whether an approach is completely empty or experiencing severe queue spillback.
        </p>
      </section>

      {/* SECTION 2: ARCHITECTURE & METHODOLOGY */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-['Space_Grotesk'] text-white border-b border-cyan-500/20 pb-2">
          2. Computer Vision & Tracking Methodology
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-xl bg-[#0B111B] border border-white/10 space-y-2">
            <h3 className="text-sm font-bold font-mono text-[#00E5FF]">YOLOv8 Vehicle Detection</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              We leverage Ultralytics YOLOv8 trained on the COCO dataset, specifically filtering target class IDs: <code>1 (bicycle)</code>, <code>2 (car)</code>, <code>3 (motorcycle)</code>, <code>5 (bus)</code>, and <code>7 (truck)</code>. The model outputs precise bounding box coordinates and classification confidences.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[#0B111B] border border-white/10 space-y-2">
            <h3 className="text-sm font-bold font-mono text-[#00E5FF]">Multi-Object Tracking & Counting</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Detections across consecutive frames are associated using spatial IoU overlap and centroid euclidean distance thresholds. Each vehicle is assigned a persistent <code>track_id</code>. Directional crossing is detected by calculating cross-product sign transitions across a virtual geometric line segment.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 3: ADAPTIVE SIGNAL OPTIMIZATION */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-['Space_Grotesk'] text-white border-b border-cyan-500/20 pb-2">
          3. Smart Signal Optimization Algorithm
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          Rather than black-box reinforcement learning with unpredictable edge behaviors, VisionFlow implements a transparent, rule-based adaptive controller based on <b>Webster&apos;s critical volume ratio method</b>:
        </p>
        <div className="p-4 rounded-xl bg-[#101925] border border-cyan-500/20 font-mono text-xs text-cyan-300 space-y-1">
          <div>// Dynamic Green Allocation:</div>
          <div>Green_NS = Clamp(Min_Green, Max_Green, Cycle_Length * (Vol_NS / Total_Vol))</div>
          <div>Green_EW = Clamp(Min_Green, Max_Green, Cycle_Length * (Vol_EW / Total_Vol))</div>
          <div>// Clearance & Safety Lost Time:</div>
          <div>Cycle_Time = Green_NS + Green_EW + 2 * (Yellow + All_Red)</div>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          This guarantees collision-free phases—conflicting movements can never receive simultaneous green indications.
        </p>
      </section>

      {/* SECTION 4: ENGINEERING CHALLENGES & LEARNINGS */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-['Space_Grotesk'] text-white border-b border-cyan-500/20 pb-2">
          4. Challenges & Engineering Trade-Offs
        </h2>
        <div className="space-y-3 text-xs text-slate-300">
          <div className="p-4 rounded-xl bg-[#0B111B] border border-white/10 space-y-1">
            <div className="font-bold text-amber-400 font-mono">1. CPU vs GPU Edge Inference:</div>
            <p className="text-slate-400">
              High-resolution video inference at 30 FPS requires dedicated CUDA hardware. For universal deployment across local and CPU-only cloud VMs, we incorporated adaptive frame sampling and lightweight YOLOv8n weights, ensuring reliable processing without paid third-party APIs.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#0B111B] border border-white/10 space-y-1">
            <div className="font-bold text-amber-400 font-mono">2. Occlusion & Camera Calibration Limitations:</div>
            <p className="text-slate-400">
              In heavy traffic, large trucks temporarily occlude smaller two-wheelers. To avoid deceptive claims, VisionFlow explicitly documents that real-world metric speed cannot be calculated without geometric camera calibration matrices and surveyed ground-plane distance markers.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#0B111B] border border-white/10 space-y-1">
            <div className="font-bold text-amber-400 font-mono">3. Privacy-First Architecture:</div>
            <p className="text-slate-400">
              The system strictly avoids facial recognition, biometric analysis, and license plate reading (ANPR). Vehicles are tracked purely as anonymized bounding boxes with transient mathematical centroids.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 5: CONCLUSION & ACTIONS */}
      <section className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs font-mono text-slate-400">
          Ready to inspect the live implementation?
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/detection"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#00E5FF] text-black hover:bg-cyan-300 font-mono"
          >
            <span>Launch Detection Lab</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/architecture"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono bg-[#101925] border border-white/10 text-white hover:border-cyan-400"
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>Interactive Architecture</span>
          </Link>
          <Link
            href="/docs"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono bg-[#101925] border border-white/10 text-white hover:border-cyan-400"
          >
            <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
            <span>API Documentation</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
