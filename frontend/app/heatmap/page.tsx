"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Flame,
  Sliders,
  Download,
  Eye,
  RefreshCw,
  Info,
  Layers,
  Sparkles
} from "lucide-react";
import { listAnalyses } from "@/lib/api";
import { AnalysisSession } from "@/types";

export default function TrafficHeatmapPage() {
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [activeSession, setActiveSession] = useState<AnalysisSession | null>(null);
  const [opacity, setOpacity] = useState<number>(65); // 0-100%
  const [intensity, setIntensity] = useState<number>(50); // visual saturation
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const data = await listAnalyses();
      setSessions(data);
      const withHeatmap = data.find((s) => s.heatmap_url);
      if (withHeatmap) {
        setSelectedSessionId(withHeatmap.id);
        setActiveSession(withHeatmap);
      } else if (data.length > 0) {
        setSelectedSessionId(data[0].id);
        setActiveSession(data[0]);
      }
    } catch (err) {
      console.error("Failed to load sessions:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSession = (id: string) => {
    setSelectedSessionId(id);
    const found = sessions.find((s) => s.id === id);
    if (found) setActiveSession(found);
  };

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-['Space_Grotesk'] text-white">
              Traffic Concentration Heatmap
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-amber-950/80 text-amber-300 border border-amber-500/40 font-semibold flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              SPATIAL ACCUMULATION
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Spatial accumulation of tracked vehicle centroids across the monitored camera field of view.
          </p>
        </div>

        {/* Session Selector */}
        <div className="flex items-center gap-3">
          <select
            value={selectedSessionId}
            onChange={(e) => handleSelectSession(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#101925] border border-cyan-500/30 text-xs font-mono text-white outline-none focus:border-cyan-400"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.filename} ({s.total_vehicle_count} vehicles)
              </option>
            ))}
          </select>
          <button
            onClick={fetchSessions}
            className="p-2 rounded-xl bg-[#101925] border border-white/10 text-slate-300 hover:text-white hover:border-cyan-400"
            title="Refresh sessions"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Heatmap Viewport (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-black border border-cyan-500/30 aspect-video flex items-center justify-center shadow-[0_0_40px_rgba(245,158,11,0.08)]">
            {activeSession?.heatmap_url ? (
              <div className="relative w-full h-full flex items-center justify-center">
                <img
                  src={activeSession.heatmap_url}
                  alt="Spatial Concentration Heatmap"
                  className="w-full h-full object-contain"
                  style={{
                    opacity: opacity / 100,
                    filter: `saturate(${intensity * 2}%)`
                  }}
                />
              </div>
            ) : (
              <div className="p-8 text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-[#101925] border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                  <Flame className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold font-['Space_Grotesk'] text-white">
                  No Heatmap Available For Selected Session
                </h3>
                <p className="text-xs text-slate-400 max-w-sm">
                  Run a video analysis session in the Detection Lab to automatically generate a spatial concentration heatmap.
                </p>
                <Link
                  href="/detection"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono bg-[#00E5FF] text-black font-bold hover:bg-cyan-300"
                >
                  Go To Detection Lab
                </Link>
              </div>
            )}

            {/* Thermal Scale Bar Overlay */}
            <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2 p-2 rounded-xl bg-[#05070B]/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-slate-300">
              <span>LOW DENSITY</span>
              <div className="w-24 h-2 rounded bg-gradient-to-r from-blue-600 via-green-400 via-yellow-400 to-red-600" />
              <span>HIGH DENSITY</span>
            </div>
          </div>

          {/* Download Action */}
          {activeSession?.heatmap_url && (
            <div className="flex items-center justify-between p-4 rounded-xl bg-[#0B111B] border border-cyan-500/20">
              <span className="text-xs font-mono text-slate-400">
                Session: <b className="text-white">{activeSession.id}</b>
              </span>
              <a
                href={activeSession.heatmap_url}
                download={`visionflow_heatmap_${activeSession.id.slice(0, 8)}.png`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#101925] border border-cyan-500/30 text-xs font-mono text-cyan-300 hover:border-cyan-400"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Heatmap PNG</span>
              </a>
            </div>
          )}
        </div>

        {/* Right Column: Controls & Methodology (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20 space-y-5">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#00E5FF]" />
              <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider">
                Display Adjustments
              </h3>
            </div>

            {/* Opacity Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-300">Heatmap Layer Opacity</span>
                <span className="text-[#00E5FF] font-bold">{opacity}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={opacity}
                onChange={(e) => setOpacity(parseInt(e.target.value))}
                className="w-full accent-[#00E5FF] cursor-pointer"
              />
            </div>

            {/* Intensity / Saturation Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-300">Thermal Saturation</span>
                <span className="text-amber-400 font-bold">{intensity}%</span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                value={intensity}
                onChange={(e) => setIntensity(parseInt(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Explicit Scope & Methodology Notice */}
          <div className="p-6 rounded-2xl bg-[#101925] border border-cyan-500/20 space-y-3">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold">
              <Info className="w-4 h-4" />
              <span>Camera Viewport Scope Notice</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              This spatial heatmap represents the <b>observed trajectory concentration of vehicles within the camera&apos;s physical perspective</b>, computed via Gaussian kernel smoothing on centroid coordinates.
            </p>
            <div className="p-3 rounded-xl bg-[#0B111B] border border-white/5 text-[11px] font-mono text-slate-400 space-y-1">
              <div>• Red zones indicate recurrent deceleration or lane queuing.</div>
              <div>• Does NOT represent citywide geographical GIS maps.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
