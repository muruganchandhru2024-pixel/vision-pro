"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Terminal,
  Server,
  Code2,
  FileCode,
  Shield,
  ExternalLink,
  Layers,
  Cpu,
  Database
} from "lucide-react";

export default function DocsPage() {
  return (
    <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/30">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-400">
              Developer Documentation
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-500/30 font-semibold">
              v1.0.0
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-['Space_Grotesk'] text-white mt-1">
            Technical Setup & API Reference
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Complete local deployment guide, REST API specifications, and architecture parameters.
          </p>
        </div>

        <Link
          href="/architecture"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono bg-[#101925] border border-cyan-500/40 text-cyan-300 hover:border-cyan-400"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Interactive Architecture →</span>
        </Link>
      </div>

      {/* QUICK JUMP NAVIGATION */}
      <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
        <a href="#quickstart" className="px-3 py-1.5 rounded-lg bg-[#101925] border border-white/10 hover:border-cyan-400 text-slate-300 hover:text-white">
          1. Quickstart & Local Setup
        </a>
        <a href="#api-specs" className="px-3 py-1.5 rounded-lg bg-[#101925] border border-white/10 hover:border-cyan-400 text-slate-300 hover:text-white">
          2. REST API Specifications
        </a>
        <a href="#docker" className="px-3 py-1.5 rounded-lg bg-[#101925] border border-white/10 hover:border-cyan-400 text-slate-300 hover:text-white">
          3. Docker Deployment
        </a>
        <a href="#security" className="px-3 py-1.5 rounded-lg bg-[#101925] border border-white/10 hover:border-cyan-400 text-slate-300 hover:text-white">
          4. Security & Privacy
        </a>
      </div>

      {/* SECTION 1: QUICKSTART */}
      <section id="quickstart" className="space-y-4">
        <h2 className="text-xl font-bold font-['Space_Grotesk'] text-white border-b border-cyan-500/20 pb-2 flex items-center gap-2">
          <Terminal className="w-5 h-5 text-[#00E5FF]" />
          <span>1. Quickstart & Local Setup</span>
        </h2>

        <div className="space-y-4 text-xs font-mono">
          {/* Step 1: Clone & Setup Venv */}
          <div className="p-4 rounded-xl bg-[#0B111B] border border-white/10 space-y-2">
            <div className="font-bold text-white">Step 1: Set Up Python Backend Virtual Environment</div>
            <div className="text-slate-400">Prerequisites: Python 3.11 or 3.12</div>
            <pre className="p-3 rounded-lg bg-black/80 text-cyan-300 overflow-x-auto">
{`# Create virtual environment
python -m venv backend/venv

# Activate virtual environment
# Windows:
backend\\venv\\Scripts\\activate
# Linux/macOS:
source backend/venv/bin/activate

# Install dependencies (CPU PyTorch + OpenCV + YOLO)
pip install -r backend/requirements.txt`}
            </pre>
          </div>

          {/* Step 2: Start Backend */}
          <div className="p-4 rounded-xl bg-[#0B111B] border border-white/10 space-y-2">
            <div className="font-bold text-white">Step 2: Start FastAPI Inference Server</div>
            <pre className="p-3 rounded-lg bg-black/80 text-cyan-300 overflow-x-auto">
{`# Start uvicorn server on port 8000
python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload

# Verify health status:
curl http://127.0.0.1:8000/api/health`}
            </pre>
          </div>

          {/* Step 3: Frontend Setup */}
          <div className="p-4 rounded-xl bg-[#0B111B] border border-white/10 space-y-2">
            <div className="font-bold text-white">Step 3: Start Next.js Frontend</div>
            <div className="text-slate-400">Prerequisites: Node.js 18+ or 20+</div>
            <pre className="p-3 rounded-lg bg-black/80 text-cyan-300 overflow-x-auto">
{`cd frontend
npm install --legacy-peer-deps
npm run dev

# Open http://localhost:3000 in your browser`}
            </pre>
          </div>
        </div>
      </section>

      {/* SECTION 2: REST API SPECIFICATIONS */}
      <section id="api-specs" className="space-y-4">
        <h2 className="text-xl font-bold font-['Space_Grotesk'] text-white border-b border-cyan-500/20 pb-2 flex items-center gap-2">
          <Server className="w-5 h-5 text-indigo-400" />
          <span>2. REST API Endpoints Specification</span>
        </h2>

        <div className="space-y-3 text-xs font-mono">
          {[
            { method: "GET", path: "/api/health", desc: "Returns model version, hardware device (CPU/CUDA), and database health." },
            { method: "POST", path: "/api/analyses", desc: "Uploads a traffic video or selects bundled sample to dispatch background YOLO inference." },
            { method: "GET", path: "/api/analyses", desc: "Lists all historical analysis sessions with counts, congestion levels, and timestamps." },
            { method: "GET", path: "/api/analyses/{id}/status", desc: "Real-time polling endpoint reporting completion percentage and active FPS." },
            { method: "GET", path: "/api/analyses/{id}/metrics", desc: "Returns time-series frame telemetry and multi-axis Traffic DNA radar scores." },
            { method: "GET", path: "/api/analyses/{id}/output", desc: "Streams or downloads the annotated MP4 video with HUD and bounding boxes." },
            { method: "GET", path: "/api/analyses/{id}/heatmap", desc: "Returns the 2D spatial trajectory concentration PNG." },
            { method: "POST", path: "/api/analyses/{id}/cancel", desc: "Gracefully cancels an actively processing background worker thread." },
            { method: "DELETE", path: "/api/analyses/{id}", desc: "Purges the session record and associated media files from storage." },
            { method: "POST", path: "/api/detect/image", desc: "Accepts single image upload, executes YOLOv8, and returns annotated image." },
            { method: "POST", path: "/api/detect/frame", desc: "Processes single base64 webcam frame with sub-second turnaround." },
            { method: "POST", path: "/api/signals/recommend", desc: "Computes Webster adaptive split times based on directional approach demand." },
            { method: "GET", path: "/api/reports/{id}/csv", desc: "Downloads formatted CSV file containing session metrics and track events." },
            { method: "GET", path: "/api/reports/{id}/pdf", desc: "Generates an executive ReportLab PDF report with tables and disclosures." },
            { method: "WS", path: "/ws/monitoring", desc: "WebSocket endpoint for continuous frame streaming and live detection." }
          ].map((ep, i) => (
            <div key={i} className="p-3.5 rounded-xl bg-[#0B111B] border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ep.method === "GET" ? "bg-emerald-950 text-emerald-400" : ep.method === "POST" ? "bg-cyan-950 text-cyan-400" : ep.method === "DELETE" ? "bg-red-950 text-red-400" : "bg-purple-950 text-purple-400"}`}>
                  {ep.method}
                </span>
                <span className="font-bold text-white">{ep.path}</span>
              </div>
              <div className="text-slate-400 text-[11px] sm:max-w-md">{ep.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: DOCKER DEPLOYMENT */}
      <section id="docker" className="space-y-4">
        <h2 className="text-xl font-bold font-['Space_Grotesk'] text-white border-b border-cyan-500/20 pb-2 flex items-center gap-2">
          <FileCode className="w-5 h-5 text-amber-400" />
          <span>3. Docker Containerization</span>
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          Both frontend and backend services can be containerized using the provided <code>docker-compose.yml</code> at the repository root:
        </p>
        <pre className="p-4 rounded-xl bg-black/80 text-xs font-mono text-cyan-300 overflow-x-auto">
{`# Build and run containers
docker-compose up --build -d

# Check running services
docker-compose ps`}
        </pre>
      </section>

      {/* SECTION 4: SECURITY & PRIVACY */}
      <section id="security" className="space-y-4">
        <h2 className="text-xl font-bold font-['Space_Grotesk'] text-white border-b border-cyan-500/20 pb-2 flex items-center gap-2">
          <Shield className="w-5 h-5 text-emerald-400" />
          <span>4. Security & Privacy Guarantees</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-[#0B111B] border border-white/10 space-y-1">
            <div className="font-bold text-white font-mono">No Biometric or Face Tracking</div>
            <p className="text-slate-400 leading-relaxed">
              VisionFlow targets only vehicular bounding boxes (COCO classes 1, 2, 3, 5, 7). No facial landmarks or individual pedestrian identities are collected or stored.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#0B111B] border border-white/10 space-y-1">
            <div className="font-bold text-white font-mono">Safe File Upload Validation</div>
            <p className="text-slate-400 leading-relaxed">
              Strict MIME-type checking, extension verification, path traversal prevention, and upload size capping (150MB limit) protect the host file system.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
