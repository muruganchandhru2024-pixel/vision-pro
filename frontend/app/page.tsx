"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Cpu,
  LayoutDashboard,
  Sparkles,
  ArrowRight,
  Eye,
  Activity,
  Layers,
  Flame,
  TrafficCone,
  FileText,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Play
} from "lucide-react";

// Dynamic import for 3D hero scene with SSR disabled
const TrafficIntersection3D = dynamic(
  () => import("@/components/three/TrafficIntersection3D"),
  { ssr: false, loading: () => (
    <div className="w-full h-[450px] md:h-[600px] rounded-2xl bg-[#0B111B] border border-cyan-500/20 flex items-center justify-center">
      <div className="flex items-center gap-3 text-cyan-400 font-mono text-sm">
        <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        INITIALIZING 3D SMART CITY SCENE...
      </div>
    </div>
  )}
);

export default function LandingPage() {
  return (
    <div className="flex-1 flex flex-col tech-grid">
      {/* HERO SECTION */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden">
        {/* Subtle radial ambient neon glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-gradient-to-tr from-cyan-500/10 via-indigo-500/10 to-transparent blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Headline Column */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#101925] border border-cyan-500/30 text-xs font-mono text-cyan-300 shadow-[0_0_15px_rgba(0,229,255,0.15)]">
                <span className="w-2 h-2 rounded-full bg-[#00E5FF] animate-pulse" />
                <span>VISIONFLOW AI 1.0 • REAL COMPUTER VISION ENGINE</span>
              </div>

              {/* Main Titles */}
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-6xl xl:text-7xl font-extrabold tracking-tight font-['Space_Grotesk'] text-white">
                  VISION<span className="text-[#00E5FF]">FLOW</span>
                </h1>
                <p className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-indigo-300 font-['Space_Grotesk'] tracking-wide">
                  SEE BEYOND TRAFFIC.
                </p>
              </div>

              {/* Supporting Headline & Description */}
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-cyan-300/90 font-mono">
                  Real-time vision. Intelligent insights. Smarter mobility.
                </h2>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0">
                  VisionFlow transforms road traffic footage into actionable intelligence using state-of-the-art computer vision, multi-object tracking, and interactive congestion analytics.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
                <Link
                  href="/detection"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-[#00E5FF] to-[#6366F1] text-black hover:opacity-95 shadow-[0_0_25px_rgba(0,229,255,0.35)] transition-all font-mono"
                >
                  <Cpu className="w-4 h-4" />
                  <span>Launch AI Detection</span>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </Link>

                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#101925] border border-cyan-500/30 text-white hover:bg-[#131E2D] hover:border-cyan-400 transition-all font-mono"
                >
                  <LayoutDashboard className="w-4 h-4 text-cyan-400" />
                  <span>Explore Dashboard</span>
                </Link>

                <Link
                  href="/project"
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>View Project</span>
                </Link>
              </div>

              {/* Verified Features Bar */}
              <div className="pt-4 flex items-center justify-center lg:justify-start gap-6 text-[12px] font-mono text-slate-400 border-t border-white/5">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                  <span>Actual YOLO Inference</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#00E5FF]" />
                  <span>Centroid Multi-Tracking</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#A855F7]" />
                  <span>Adaptive Signal Engine</span>
                </div>
              </div>
            </div>

            {/* Right Column: 3D Smart City Hero Simulation */}
            <div className="lg:col-span-6 w-full">
              <TrafficIntersection3D />
            </div>
          </div>
        </div>
      </section>

      {/* THE PROBLEM & THE SOLUTION */}
      <section className="py-20 border-t border-cyan-500/10 bg-[#070B12]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <h2 className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase">
              Operational Paradigm
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold font-['Space_Grotesk'] text-white">
              The Traffic Intelligence Gap
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Modern urban intersections produce terabytes of CCTV video feeds that remain passive, unanalyzed, and disconnected from real-time traffic signal optimization.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* The Problem Card */}
            <div className="p-8 rounded-2xl bg-[#0B111B] border border-red-500/20 space-y-6 relative overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-red-950/60 border border-red-500/30 flex items-center justify-center text-red-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xl font-bold font-['Space_Grotesk'] text-white">Conventional Traffic Monitoring</h4>
                <p className="text-xs font-mono text-red-400 mt-1">Manual, Unscalable, Reactive</p>
              </div>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <span><b>Manual Traffic Observation:</b> Human operators cannot continuously count or classify vehicles across multi-camera grids.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <span><b>Lack of Real-Time Insights:</b> Historical surveys provide outdated traffic counts months after congestion bottlenecks occur.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <span><b>Inefficient Signal Timings:</b> Pre-timed fixed traffic lights waste millions of commuting hours on empty green lights.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <span><b>Unused Video Footage:</b> Municipal surveillance networks store massive video archives without extracting actionable data.</span>
                </li>
              </ul>
            </div>

            {/* The Solution Card */}
            <div className="p-8 rounded-2xl bg-[#101925] border border-cyan-500/30 space-y-6 relative overflow-hidden shadow-[0_0_30px_rgba(0,229,255,0.06)]">
              <div className="w-10 h-10 rounded-xl bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center text-[#00E5FF]">
                <Eye className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xl font-bold font-['Space_Grotesk'] text-white">The VisionFlow AI Engine</h4>
                <p className="text-xs font-mono text-[#00E5FF] mt-1">Automated, Edge-Ready, Predictive</p>
              </div>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] mt-1.5 shrink-0" />
                  <span><b>Automated Computer Vision:</b> Pretrained YOLOv8 identifies cars, motorcycles, buses, trucks, and bicycles with millisecond precision.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] mt-1.5 shrink-0" />
                  <span><b>Trajectory & Line Crossing:</b> Assigns unique IDs and counts directional movement across configurable virtual counting tripwires.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] mt-1.5 shrink-0" />
                  <span><b>Adaptive Signal Recommendations:</b> Webster-inspired algorithm computes optimal green allocations based on measured directional queue demand.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] mt-1.5 shrink-0" />
                  <span><b>Instant Executive Reporting:</b> Generates downloadable CSV datasets and styled executive PDF reports with zero manual overhead.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CORE CAPABILITIES GRID */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <h2 className="text-xs font-mono font-bold tracking-widest text-[#00E5FF] uppercase">
            Core Capabilities
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold font-['Space_Grotesk'] text-white">
            Built For Real-World Mobility Analytics
          </h3>
          <p className="text-sm text-slate-400">
            Eight interconnected modules working synchronously to deliver comprehensive traffic intelligence.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Cpu,
              title: "AI Vehicle Detection",
              desc: "Genuine YOLOv8 neural network inference detecting 5 COCO vehicle classes with configurable confidence thresholds.",
              badge: "PyTorch YOLO"
            },
            {
              icon: Layers,
              title: "Vehicle Classification",
              desc: "Categorizes observed flow into Cars, Motorcycles, Buses, Heavy Commercial Trucks, and Bicycles.",
              badge: "5 Classes"
            },
            {
              icon: Activity,
              title: "Multi-Object Tracking",
              desc: "ByteTrack-compatible centroid and IoU tracker maintaining vehicle identities and continuous trajectory histories.",
              badge: "Unique IDs"
            },
            {
              icon: Eye,
              title: "Directional Counting",
              desc: "Mathematical line-segment intersection detects virtual tripwire crossing and separates Northbound vs Southbound flow.",
              badge: "Virtual Line"
            },
            {
              icon: Flame,
              title: "Traffic Density Heatmaps",
              desc: "2D spatial kernel density estimation accumulating vehicle trajectories into smoothed thermal concentration maps.",
              badge: "KDE Thermal"
            },
            {
              icon: AlertTriangle,
              title: "Explainable Congestion",
              desc: "Calculates occupancy percentage and vehicle density ratios with transparent mathematical formulas.",
              badge: "Rule-Based"
            },
            {
              icon: TrafficCone,
              title: "Adaptive Smart Signals",
              desc: "Calculates dynamic split timings, clearance intervals, and estimated waiting time reduction percentages.",
              badge: "Webster Sim"
            },
            {
              icon: FileText,
              title: "Automated Reports",
              desc: "Generates formatted PDF executive intelligence reports and structured CSV telemetry exports on demand.",
              badge: "PDF / CSV"
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20 hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(0,229,255,0.15)] transition-all group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#101925] border border-cyan-500/30 flex items-center justify-center text-[#00E5FF] group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                    {item.badge}
                  </span>
                </div>
                <h4 className="text-base font-bold font-['Space_Grotesk'] text-white group-hover:text-cyan-300 transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS PIPELINE */}
      <section className="py-20 border-t border-cyan-500/10 bg-[#070B12]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <h2 className="text-xs font-mono font-bold tracking-widest text-[#00E5FF] uppercase">
              System Pipeline
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold font-['Space_Grotesk'] text-white">
              From Raw Pixels To Mobility Intelligence
            </h3>
            <p className="text-sm text-slate-400">
              An end-to-end processing pipeline transforming unstructured video footage into structured spatial data.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 relative">
            {[
              { step: "01", title: "Video Input", desc: "Upload MP4/AVI or stream webcam frames", icon: "🎥" },
              { step: "02", title: "AI Detection", desc: "YOLOv8 detects bounding boxes & classes", icon: "🧠" },
              { step: "03", title: "Object Tracking", desc: "Centroid tracker assigns persistent IDs", icon: "🎯" },
              { step: "04", title: "Traffic Analytics", desc: "Occupancy, flow rate & directional counts", icon: "📊" },
              { step: "05", title: "Backend API", desc: "FastAPI, background worker & SQLite", icon: "⚡" },
              { step: "06", title: "Dashboard", desc: "Interactive charts, replay & heatmaps", icon: "💻" }
            ].map((p, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl bg-[#0B111B] border border-cyan-500/25 relative flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-cyan-400 mb-2">
                    <span>STEP {p.step}</span>
                    <span className="text-base">{p.icon}</span>
                  </div>
                  <h4 className="text-sm font-bold font-['Space_Grotesk'] text-white">{p.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">{p.desc}</p>
                </div>
                <div className="mt-4 h-1 w-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full opacity-60" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE PRODUCT PREVIEW BANNER */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-[#101925] via-[#0B111B] to-[#05070B] border border-cyan-500/30 shadow-[0_0_50px_rgba(0,229,255,0.1)] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-xs font-mono text-cyan-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>EXPERIENCE THE PLATFORM</span>
              </div>
              <h3 className="text-3xl sm:text-4xl font-extrabold font-['Space_Grotesk'] text-white">
                Live Traffic Analytics Dashboard
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Inspect processed vehicle telemetry, view traffic composition donuts, review hourly flow rates, and explore our signature Traffic DNA radar signature.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-[#00E5FF] text-black hover:bg-cyan-300 shadow-[0_0_20px_rgba(0,229,255,0.4)] transition-all font-mono"
                >
                  <Play className="w-4 h-4 fill-black" />
                  <span>Open Traffic Dashboard</span>
                </Link>
                <Link
                  href="/detection"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#101925] border border-white/10 text-white hover:border-cyan-400 transition-all font-mono"
                >
                  <span>Test Video Analysis</span>
                </Link>
              </div>
            </div>

            {/* Metric preview cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-[#0B111B]/90 border border-cyan-500/20">
                <div className="text-[11px] font-mono text-slate-400">TOTAL VEHICLES</div>
                <div className="text-3xl font-extrabold font-['Space_Grotesk'] text-white mt-1">148</div>
                <div className="text-[10px] text-green-400 mt-1 font-mono">↑ Sample Corridor Count</div>
              </div>
              <div className="p-5 rounded-2xl bg-[#0B111B]/90 border border-cyan-500/20">
                <div className="text-[11px] font-mono text-slate-400">FLOW RATE</div>
                <div className="text-3xl font-extrabold font-['Space_Grotesk'] text-[#00E5FF] mt-1">74.0</div>
                <div className="text-[10px] text-slate-400 mt-1 font-mono">Vehicles / Minute</div>
              </div>
              <div className="p-5 rounded-2xl bg-[#0B111B]/90 border border-cyan-500/20">
                <div className="text-[11px] font-mono text-slate-400">CONGESTION LEVEL</div>
                <div className="text-2xl font-extrabold font-['Space_Grotesk'] text-[#F59E0B] mt-1">Moderate</div>
                <div className="text-[10px] text-slate-400 mt-1 font-mono">42% Spatial Occupancy</div>
              </div>
              <div className="p-5 rounded-2xl bg-[#0B111B]/90 border border-cyan-500/20">
                <div className="text-[11px] font-mono text-slate-400">SIGNAL EFFICIENCY</div>
                <div className="text-3xl font-extrabold font-['Space_Grotesk'] text-[#22C55E] mt-1">+28.5%</div>
                <div className="text-[10px] text-green-400 mt-1 font-mono">Wait Time Reduction</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TECH STACK SECTION */}
      <section className="py-16 border-t border-cyan-500/10 bg-[#070B12]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-8">
            Engineered with modern, production-grade open source technologies
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs font-mono text-slate-400">
            {["Next.js 16 (App Router)", "TypeScript", "Tailwind CSS", "Three.js / Fiber", "FastAPI (Python)", "Ultralytics YOLOv8", "PyTorch CPU/CUDA", "OpenCV", "SQLAlchemy", "ReportLab"].map((t, idx) => (
              <div key={idx} className="px-3.5 py-1.5 rounded-lg bg-[#101925] border border-cyan-500/20 text-slate-300">
                {t}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <h2 className="text-3xl sm:text-5xl font-extrabold font-['Space_Grotesk'] text-white">
          Experience Traffic Intelligence.
        </h2>
        <p className="text-base text-slate-400 max-w-xl mx-auto">
          Upload a traffic video, run real YOLO inference, and observe computer vision in action.
        </p>
        <div>
          <Link
            href="/detection"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-base font-bold bg-gradient-to-r from-[#00E5FF] to-[#6366F1] text-black hover:opacity-95 shadow-[0_0_35px_rgba(0,229,255,0.4)] transition-all font-mono"
          >
            <Cpu className="w-5 h-5" />
            <span>Launch VisionFlow AI</span>
            <ArrowRight className="w-5 h-5 ml-1" />
          </Link>
        </div>
      </section>
    </div>
  );
}
