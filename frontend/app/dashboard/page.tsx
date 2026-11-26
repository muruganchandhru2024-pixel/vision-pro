"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Cpu,
  Car,
  Bike,
  Bus,
  Truck,
  Activity,
  AlertTriangle,
  Clock,
  Sparkles,
  Download,
  Flame,
  TrafficCone,
  RefreshCw,
  Info,
  CheckCircle2
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";
import { listAnalyses, getAnalysisMetrics } from "@/lib/api";
import { DEMO_SESSION, DEMO_METRICS } from "@/lib/demoData";
import { AnalysisSession, AnalysisMetricsResponse } from "@/types";

const CATEGORY_COLORS: Record<string, string> = {
  car: "#00E5FF",
  motorcycle: "#A855F7",
  bus: "#F59E0B",
  truck: "#EF4444",
  bicycle: "#22C55E"
};

export default function DashboardPage() {
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>("demo");
  const [activeSession, setActiveSession] = useState<AnalysisSession>(DEMO_SESSION);
  const [metrics, setMetrics] = useState<AnalysisMetricsResponse>(DEMO_METRICS);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Fetch sessions on mount
  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const data = await listAnalyses();
      setSessions(data);
      if (data.length > 0 && !isDemoMode) {
        setSelectedSessionId(data[0].id);
        setActiveSession(data[0]);
        loadSessionMetrics(data[0].id);
      } else {
        // Fallback to demo mode if no sessions recorded yet
        setIsDemoMode(true);
        setSelectedSessionId("demo");
        setActiveSession(DEMO_SESSION);
        setMetrics(DEMO_METRICS);
      }
    } catch {
      setIsDemoMode(true);
      setSelectedSessionId("demo");
      setActiveSession(DEMO_SESSION);
      setMetrics(DEMO_METRICS);
    } finally {
      setLoading(false);
    }
  };

  const loadSessionMetrics = async (id: string) => {
    try {
      const m = await getAnalysisMetrics(id);
      setMetrics(m);
    } catch {
      // Fallback to demo metrics if metric fetch fails
      setMetrics(DEMO_METRICS);
    }
  };

  const handleSelectSession = (id: string) => {
    setSelectedSessionId(id);
    if (id === "demo") {
      setIsDemoMode(true);
      setActiveSession(DEMO_SESSION);
      setMetrics(DEMO_METRICS);
    } else {
      setIsDemoMode(false);
      const found = sessions.find((s) => s.id === id);
      if (found) {
        setActiveSession(found);
        loadSessionMetrics(id);
      }
    }
  };

  // Pie chart data for vehicle distribution
  const pieData = Object.entries(activeSession.class_counts || {}).map(([key, val]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value: val,
    color: CATEGORY_COLORS[key.toLowerCase()] || "#6366F1"
  }));

  // Direction data
  const directionData = Object.entries(activeSession.direction_counts || {}).map(([dir, count]) => ({
    direction: dir,
    count
  }));

  // Radar data for Traffic DNA
  const dnaRadarData = [
    { subject: "Commercial Share", value: metrics.traffic_dna.commercial_share, fullMark: 100 },
    { subject: "Two-Wheeler Share", value: metrics.traffic_dna.two_wheeler_share, fullMark: 100 },
    { subject: "Peak Intensity", value: metrics.traffic_dna.peak_intensity, fullMark: 100 },
    { subject: "Directional Symmetry", value: metrics.traffic_dna.directional_symmetry, fullMark: 100 },
    { subject: "Flow Consistency", value: metrics.traffic_dna.flow_consistency, fullMark: 100 },
    { subject: "Congestion Pressure", value: metrics.traffic_dna.congestion_pressure, fullMark: 100 }
  ];

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header & Session Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-['Space_Grotesk'] text-white">
              Traffic Analytics Dashboard
            </h1>
            {isDemoMode ? (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-amber-950/80 text-amber-300 border border-amber-500/40 font-semibold">
                DEMO MODE
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                REAL AI SESSION
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Source: <span className="text-white">{activeSession.filename}</span> • Status: <span className="uppercase text-cyan-400">{activeSession.status}</span>
          </p>
        </div>

        {/* Controls: Session Dropdown & Demo Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Session Picker */}
          <select
            value={selectedSessionId}
            onChange={(e) => handleSelectSession(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#101925] border border-cyan-500/30 text-xs font-mono text-white outline-none focus:border-cyan-400"
          >
            <option value="demo">Demo Simulation (Urban Junction)</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.filename} ({new Date(s.created_at).toLocaleTimeString()})
              </option>
            ))}
          </select>

          {/* Refresh button */}
          <button
            onClick={fetchSessions}
            className="p-2 rounded-xl bg-[#101925] border border-white/10 text-slate-300 hover:text-white hover:border-cyan-400 transition-colors"
            title="Refresh sessions from database"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>

          {/* New Detection Action */}
          <Link
            href="/detection"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#00E5FF] text-black hover:bg-cyan-300 transition-colors font-mono"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>NEW ANALYSIS</span>
          </Link>
        </div>
      </div>

      {/* METRIC CARDS ROW */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
        {/* Card 1: Total Vehicles */}
        <div className="p-4 rounded-xl bg-[#0B111B] border border-cyan-500/20 col-span-2">
          <div className="text-[11px] font-mono text-slate-400 uppercase">Total Vehicles</div>
          <div className="text-3xl font-extrabold font-['Space_Grotesk'] text-white mt-1">
            {activeSession.total_vehicle_count}
          </div>
          <div className="text-[11px] text-cyan-400 mt-1 font-mono">
            Line Crossing Count
          </div>
        </div>

        {/* Card 2: Cars */}
        <div className="p-4 rounded-xl bg-[#0B111B] border border-cyan-500/20 col-span-1">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 uppercase">
            <Car className="w-3.5 h-3.5 text-[#00E5FF]" />
            <span>Cars</span>
          </div>
          <div className="text-2xl font-bold font-['Space_Grotesk'] text-[#00E5FF] mt-1">
            {activeSession.class_counts?.car ?? 0}
          </div>
        </div>

        {/* Card 3: Motorcycles */}
        <div className="p-4 rounded-xl bg-[#0B111B] border border-cyan-500/20 col-span-1">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 uppercase">
            <Bike className="w-3.5 h-3.5 text-[#A855F7]" />
            <span>Bikes</span>
          </div>
          <div className="text-2xl font-bold font-['Space_Grotesk'] text-[#A855F7] mt-1">
            {activeSession.class_counts?.motorcycle ?? 0}
          </div>
        </div>

        {/* Card 4: Buses */}
        <div className="p-4 rounded-xl bg-[#0B111B] border border-cyan-500/20 col-span-1">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 uppercase">
            <Bus className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>Buses</span>
          </div>
          <div className="text-2xl font-bold font-['Space_Grotesk'] text-[#F59E0B] mt-1">
            {activeSession.class_counts?.bus ?? 0}
          </div>
        </div>

        {/* Card 5: Trucks */}
        <div className="p-4 rounded-xl bg-[#0B111B] border border-cyan-500/20 col-span-1">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 uppercase">
            <Truck className="w-3.5 h-3.5 text-[#EF4444]" />
            <span>Trucks</span>
          </div>
          <div className="text-2xl font-bold font-['Space_Grotesk'] text-[#EF4444] mt-1">
            {activeSession.class_counts?.truck ?? 0}
          </div>
        </div>

        {/* Card 6: Flow Rate */}
        <div className="p-4 rounded-xl bg-[#0B111B] border border-cyan-500/20 col-span-1">
          <div className="text-[11px] font-mono text-slate-400 uppercase">Flow Rate</div>
          <div className="text-2xl font-bold font-['Space_Grotesk'] text-white mt-1">
            {activeSession.flow_rate_vpm}
          </div>
          <div className="text-[10px] text-slate-400 font-mono">Vehicles / min</div>
        </div>

        {/* Card 7: Congestion */}
        <div className="p-4 rounded-xl bg-[#0B111B] border border-cyan-500/20 col-span-1">
          <div className="text-[11px] font-mono text-slate-400 uppercase">Congestion</div>
          <div
            className={`text-xl font-bold font-['Space_Grotesk'] mt-1 ${
              activeSession.congestion_level === "Low"
                ? "text-emerald-400"
                : activeSession.congestion_level === "Moderate"
                ? "text-amber-400"
                : "text-red-400"
            }`}
          >
            {activeSession.congestion_level}
          </div>
          <div className="text-[10px] text-slate-400 font-mono">Observed Level</div>
        </div>
      </div>

      {/* CHARTS ROW 1: TIME SERIES FLOW + TRAFFIC DNA RADAR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Visible Vehicles & Flow Rate Timeline */}
        <div className="lg:col-span-8 p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-['Space_Grotesk'] text-white">
                Traffic Volume & Density Timeline
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Real-time active vehicle counts and flow rate sampled across video duration
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                Active Vehicles
              </span>
              <span className="flex items-center gap-1.5 text-indigo-400">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                Flow (VPM)
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.time_series}>
                <defs>
                  <linearGradient id="cyanArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00E5FF" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="timestamp_sec"
                  stroke="#64748b"
                  fontSize={11}
                  tickFormatter={(val) => `${Math.round(val)}s`}
                />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#101925",
                    borderColor: "rgba(0,229,255,0.3)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontFamily: "monospace"
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="visible_vehicle_count"
                  name="Visible Vehicles"
                  stroke="#00E5FF"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#cyanArea)"
                />
                <Area
                  type="monotone"
                  dataKey="flow_rate"
                  name="Flow Rate (VPM)"
                  stroke="#6366F1"
                  strokeWidth={2}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Traffic DNA Signature */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20 space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold font-['Space_Grotesk'] text-white">
                Traffic DNA™ Signature
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/30">
                Visual Fingerprint
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono mt-1">
              Descriptive multi-axis mobility signature (Normalized 0-100)
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={dnaRadarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={9} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" fontSize={8} />
                <Radar
                  name="Traffic Signature"
                  dataKey="value"
                  stroke="#A855F7"
                  fill="#A855F7"
                  fillOpacity={0.35}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#101925",
                    borderColor: "rgba(168,85,247,0.4)",
                    borderRadius: "10px",
                    fontSize: "11px",
                    fontFamily: "monospace"
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="text-[10px] text-slate-500 font-mono italic">
            * Descriptive behavioral fingerprint; not a standardized international classification.
          </div>
        </div>
      </div>

      {/* CHARTS ROW 2: VEHICLE CLASSIFICATION DONUT & DIRECTIONAL SPLIT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Vehicle Classification Donut */}
        <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20 space-y-4">
          <h3 className="text-base font-bold font-['Space_Grotesk'] text-white">
            Vehicle Category Distribution
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#101925",
                    borderColor: "rgba(0,229,255,0.3)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontFamily: "monospace"
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Directional Traffic Bar Chart */}
        <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20 space-y-4">
          <h3 className="text-base font-bold font-['Space_Grotesk'] text-white">
            Directional Traffic Balance
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={directionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="direction" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#101925",
                    borderColor: "rgba(0,229,255,0.3)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontFamily: "monospace"
                  }}
                />
                <Bar dataKey="count" name="Observed Vehicles" fill="#6366F1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* EXPLAINABLE CONGESTION BREAKDOWN */}
      <div className="p-6 rounded-2xl bg-[#101925] border border-cyan-500/30 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-[#00E5FF]" />
            <h3 className="text-lg font-bold font-['Space_Grotesk'] text-white">
              Explainable Congestion Diagnostics
            </h3>
          </div>
          <span className="text-xs font-mono text-cyan-300">
            Formula: 60% Spatial Occupancy + 40% Monitored Density
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-4 rounded-xl bg-[#0B111B] border border-white/10 space-y-1">
            <div className="text-slate-400">Peak Observed Interval</div>
            <div className="text-lg font-bold text-white">{activeSession.peak_interval || "N/A"}</div>
            <div className="text-slate-500 text-[10px]">Interval with highest concentration</div>
          </div>
          <div className="p-4 rounded-xl bg-[#0B111B] border border-white/10 space-y-1">
            <div className="text-slate-400">Active Inference FPS</div>
            <div className="text-lg font-bold text-[#00E5FF]">{activeSession.current_fps} FPS</div>
            <div className="text-slate-500 text-[10px]">Actual hardware processing speed</div>
          </div>
          <div className="p-4 rounded-xl bg-[#0B111B] border border-white/10 space-y-1">
            <div className="text-slate-400">Model Architecture</div>
            <div className="text-lg font-bold text-indigo-300">{activeSession.model_version}</div>
            <div className="text-slate-500 text-[10px]">COCO 80-Class Pretrained Backbone</div>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS ROW */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#0B111B] border border-cyan-500/20 text-xs font-mono">
        <div className="flex items-center gap-2 text-slate-400">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Need to export this session data?</span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={selectedSessionId !== "demo" ? `/api/reports/${selectedSessionId}/csv` : "#"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101925] border border-white/10 text-white hover:border-cyan-400 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV Telemetry</span>
          </a>
          <a
            href={selectedSessionId !== "demo" ? `/api/reports/${selectedSessionId}/pdf` : "#"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF Report</span>
          </a>
        </div>
      </div>
    </div>
  );
}
