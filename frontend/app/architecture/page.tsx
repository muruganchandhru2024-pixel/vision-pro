"use client";

import React, { useState } from "react";
import {
  Layers,
  ArrowRight,
  Database,
  Cpu,
  Monitor,
  Video,
  FileCode,
  Shield,
  Activity,
  Zap,
  Info,
  CheckCircle2
} from "lucide-react";

interface ArchComponent {
  id: string;
  name: string;
  layer: "Input" | "Processing" | "Intelligence" | "Application" | "Presentation";
  purpose: string;
  input: string;
  output: string;
  tech: string;
  relationship: string;
}

const COMPONENTS: ArchComponent[] = [
  // Input Layer
  {
    id: "input-video",
    name: "Video & Image Ingestion",
    layer: "Input",
    purpose: "Handles client multipart file uploads (MP4, AVI, MOV, JPG, PNG) and bundled sample datasets.",
    input: "Raw media files from client browser or bundled server samples",
    output: "Validated file streams and local staging paths in /data/uploads",
    tech: "FastAPI UploadFile, python-multipart, Pathlib",
    relationship: "Feeds into OpenCV Frame Extraction in the Processing Layer"
  },
  {
    id: "input-webcam",
    name: "Browser MediaDevices Stream",
    layer: "Input",
    purpose: "Streams client webcam frames via HTTP/WebSocket for real-time edge monitoring.",
    input: "Base64 JPEG/PNG frames captured from browser canvas",
    output: "Decoded numpy BGR pixel matrices",
    tech: "HTML5 MediaDevices API, WebSockets / HTTP REST",
    relationship: "Feeds directly into Live Frame Inference in the Processing Layer"
  },

  // Processing Layer
  {
    id: "proc-opencv",
    name: "OpenCV Frame Extraction",
    layer: "Processing",
    purpose: "Extracts sequential video frames, reads frame dimensions, FPS, and timestamps.",
    input: "MP4/AVI video container",
    output: "Sequential BGR numpy frame arrays with precise timestamp metadata",
    tech: "OpenCV (cv2.VideoCapture, cv2.VideoWriter)",
    relationship: "Supplies raw frames to YOLO Vehicle Detector"
  },
  {
    id: "proc-yolo",
    name: "YOLOv8 Vehicle Detector",
    layer: "Processing",
    purpose: "Executes deep learning inference to detect vehicle bounding boxes and class probabilities.",
    input: "Resized BGR image frames",
    output: "Bounding box coordinates [x1, y1, x2, y2], confidence scores, class IDs",
    tech: "Ultralytics YOLOv8n, PyTorch (CPU / CUDA)",
    relationship: "Supplies frame detections to Multi-Object Tracker"
  },
  {
    id: "proc-tracker",
    name: "Centroid & IoU Multi-Object Tracker",
    layer: "Processing",
    purpose: "Maintains temporal identity persistence across frames, calculates trajectories and velocity vectors.",
    input: "Instantaneous bounding box detections",
    output: "Track objects with persistent track_id, centroid history, and direction tags",
    tech: "Python, ByteTrack-inspired bipartite spatial matching",
    relationship: "Passes tracked vehicle objects to the Intelligence Layer"
  },

  // Intelligence Layer
  {
    id: "intel-counter",
    name: "Virtual Tripwire Line Counter",
    layer: "Intelligence",
    purpose: "Evaluates line-segment intersection between vehicle centroids and virtual counting gates.",
    input: "Track centroid trajectory history and 2-point line coordinates",
    output: "Direction-specific crossing events and deduplicated vehicle totals",
    tech: "Geometric Cross-Product / Orientation Test",
    relationship: "Records VehicleEvent entities in SQLite/PostgreSQL"
  },
  {
    id: "intel-congestion",
    name: "Explainable Congestion Engine",
    layer: "Intelligence",
    purpose: "Computes transparent occupancy percentage and vehicle density ratios.",
    input: "Active vehicle bounding box areas and camera field dimensions",
    output: "Congestion classification (Low, Moderate, High, Severe) + diagnostic metrics",
    tech: "Deterministic Rule-Based Spatial Occupancy Formula",
    relationship: "Populates TrafficMetric time-series records in database"
  },
  {
    id: "intel-heatmap",
    name: "Spatial Density Heatmap Generator",
    layer: "Intelligence",
    purpose: "Accumulates centroid coordinates into a 2D density grid with Gaussian smoothing.",
    input: "All observed vehicle centroid coordinates",
    output: "Color-mapped PNG overlay displaying physical road concentration zones",
    tech: "OpenCV GaussianBlur, COLORMAP_JET, Alpha Blending",
    relationship: "Delivered to Heatmap Visualizer in Presentation Layer"
  },
  {
    id: "intel-signal",
    name: "Adaptive Smart Signal Optimizer",
    layer: "Intelligence",
    purpose: "Calculates dynamic split timings and clearance intervals using Webster's critical volume method.",
    input: "Directional queue lengths and user-defined min/max bounds",
    output: "Recommended phase green times, cycle length, and estimated delay reduction",
    tech: "Webster Traffic Delay Minimization Formulation",
    relationship: "Powers interactive Signal Simulator in Presentation Layer"
  },

  // Application Layer
  {
    id: "app-fastapi",
    name: "FastAPI REST & Background Worker",
    layer: "Application",
    purpose: "Exposes asynchronous REST APIs and spawns non-blocking background analysis tasks.",
    input: "HTTP requests from Next.js client",
    output: "Structured JSON responses, file streams, and status polling payloads",
    tech: "FastAPI, Uvicorn, Python Threading, Pydantic V2",
    relationship: "Coordinates processing workers, database sessions, and media storage"
  },
  {
    id: "app-db",
    name: "SQLAlchemy & SQLite Storage",
    layer: "Application",
    purpose: "Persists analysis sessions, vehicle crossing logs, periodic metrics, and generated reports.",
    input: "Structured ORM model instances",
    output: "Indexed relational query results",
    tech: "SQLAlchemy 2.0, SQLite (Local Dev) / PostgreSQL (Prod)",
    relationship: "Supplies historical telemetry to Presentation Layer"
  },

  // Presentation Layer
  {
    id: "pres-nextjs",
    name: "Next.js App Router & React Dashboard",
    layer: "Presentation",
    purpose: "Renders responsive dark-themed telemetry dashboard, charts, and media players.",
    input: "REST API responses from FastAPI backend",
    output: "Interactive charts (Recharts), video playback, and controls",
    tech: "Next.js 16, TypeScript, Tailwind CSS, Lucide React",
    relationship: "Direct interface for municipal operators and recruiters"
  },
  {
    id: "pres-threejs",
    name: "Three.js 3D Hero Intersection",
    layer: "Presentation",
    purpose: "Provides an interactive 3D smart city intersection hero experience with moving vehicles.",
    input: "WebGL canvas rendering pipeline",
    output: "Animated 3D miniature city intersection with orbit camera controls",
    tech: "Three.js, React Three Fiber, React Three Drei",
    relationship: "Showcases modern smart mobility simulation on the landing page"
  }
];

export default function ArchitecturePage() {
  const [selectedComp, setSelectedComp] = useState<ArchComponent>(COMPONENTS[3]); // Default to YOLO

  const layers: ArchComponent["layer"][] = [
    "Input",
    "Processing",
    "Intelligence",
    "Application",
    "Presentation"
  ];

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-['Space_Grotesk'] text-white">
              System Architecture & Data Flow
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-cyan-950/80 text-[#00E5FF] border border-cyan-500/40 font-semibold">
              INTERACTIVE DIAGRAM
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Click on any component node to inspect its internal mechanics, inputs, outputs, and dependencies.
          </p>
        </div>

        <div className="text-xs font-mono text-cyan-400 flex items-center gap-2">
          <Activity className="w-4 h-4 animate-pulse" />
          <span>REAL IMPLEMENTATION SPECIFICATION</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Interactive Diagram Flow (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {layers.map((layerName, layerIdx) => {
            const compsInLayer = COMPONENTS.filter((c) => c.layer === layerName);
            return (
              <div key={layerName} className="p-5 rounded-2xl bg-[#0B111B] border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-cyan-400 uppercase tracking-wider">
                    LAYER 0{layerIdx + 1}: {layerName.toUpperCase()} LAYER
                  </span>
                  <span className="text-slate-500">{compsInLayer.length} Modules</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {compsInLayer.map((comp) => {
                    const isSelected = selectedComp.id === comp.id;
                    return (
                      <button
                        key={comp.id}
                        onClick={() => setSelectedComp(comp)}
                        className={`p-3.5 rounded-xl text-left transition-all border ${
                          isSelected
                            ? "bg-cyan-500/20 border-cyan-400 shadow-[0_0_15px_rgba(0,229,255,0.25)]"
                            : "bg-[#101925] border-white/5 hover:border-cyan-500/30 text-slate-300"
                        }`}
                      >
                        <div className="text-xs font-bold font-mono text-white flex items-center justify-between">
                          <span>{comp.name}</span>
                          {isSelected && <span className="w-2 h-2 rounded-full bg-[#00E5FF]" />}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono mt-1 truncate">
                          {comp.tech}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Component Details Inspector (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="sticky top-24 p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/30 space-y-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 uppercase">
                  {selectedComp.layer} Layer
                </span>
                <span className="text-[11px] font-mono text-slate-500">ID: {selectedComp.id}</span>
              </div>
              <h3 className="text-xl font-bold font-['Space_Grotesk'] text-white mt-2">
                {selectedComp.name}
              </h3>
            </div>

            {/* Purpose */}
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-slate-400 uppercase">Operational Purpose</div>
              <p className="text-xs text-slate-200 leading-relaxed bg-[#101925] p-3 rounded-xl border border-white/5">
                {selectedComp.purpose}
              </p>
            </div>

            {/* Inputs & Outputs */}
            <div className="space-y-3 text-xs font-mono">
              <div className="space-y-1">
                <span className="text-slate-400">DATA INPUT:</span>
                <div className="p-2.5 rounded-lg bg-[#101925] text-cyan-300 border border-white/5">
                  {selectedComp.input}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400">DATA OUTPUT:</span>
                <div className="p-2.5 rounded-lg bg-[#101925] text-emerald-300 border border-white/5">
                  {selectedComp.output}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400">TECHNOLOGIES & LIBRARIES:</span>
                <div className="p-2.5 rounded-lg bg-[#101925] text-indigo-300 border border-white/5 font-bold">
                  {selectedComp.tech}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400">SYSTEM RELATIONSHIP:</span>
                <div className="p-2.5 rounded-lg bg-[#101925] text-slate-300 border border-white/5">
                  {selectedComp.relationship}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
