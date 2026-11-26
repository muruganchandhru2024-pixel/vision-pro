"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Download,
  Trash2,
  Search,
  ExternalLink,
  RefreshCw,
  Eye,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  FileSpreadsheet
} from "lucide-react";
import { listAnalyses, deleteAnalysis } from "@/lib/api";
import { AnalysisSession } from "@/types";

export default function ReportsPage() {
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [search, setSearch] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const data = await listAnalyses();
      setSessions(data);
    } catch (err) {
      console.error("Failed to load reports:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this analysis session and associated files?")) return;
    setDeletingId(id);
    try {
      await deleteAnalysis(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = sessions.filter((s) => {
    const matchesSearch =
      s.filename.toLowerCase().includes(search.toLowerCase()) ||
      s.id.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-['Space_Grotesk'] text-white">
              Analysis History & Reports
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-purple-950/80 text-purple-300 border border-purple-500/40 font-semibold flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-purple-400" />
              DATABASE LOGS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Inspect previous computer vision runs, download PDF intelligence summaries, and export CSV telemetry datasets.
          </p>
        </div>

        {/* Refresh */}
        <button
          onClick={fetchSessions}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#101925] border border-cyan-500/30 text-xs font-mono text-cyan-300 hover:border-cyan-400 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Database</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-[#0B111B] border border-cyan-500/20 text-xs font-mono">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search filename or session ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#101925] border border-white/10 text-white placeholder-slate-500 outline-none focus:border-cyan-400"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#101925] border border-white/10 text-white outline-none focus:border-cyan-400"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="processing">Processing</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="text-slate-400">
          Showing <span className="text-white font-bold">{filtered.length}</span> of {sessions.length} sessions
        </div>
      </div>

      {/* Reports Table Card */}
      <div className="rounded-2xl bg-[#0B111B] border border-cyan-500/20 overflow-hidden">
        {loading ? (
          <div className="py-16 text-center space-y-3 font-mono text-xs text-slate-400">
            <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
            <div>QUERYING SQLITE REPOSITORIES...</div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#101925] border border-white/10 text-slate-500 flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold font-mono text-white">No Analysis Sessions Found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto font-mono">
              Upload a traffic video in the AI Detection Lab to generate your first session.
            </p>
            <Link
              href="/detection"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono bg-[#00E5FF] text-black font-bold hover:bg-cyan-300"
            >
              Launch Detection Lab
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#101925] border-b border-white/10 text-slate-400 uppercase">
                <tr>
                  <th className="py-3 px-4">Session & File</th>
                  <th className="py-3 px-4">Date Created</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Vehicles Counted</th>
                  <th className="py-3 px-4 text-center">Congestion</th>
                  <th className="py-3 px-4 text-center">Flow (VPM)</th>
                  <th className="py-3 px-4 text-right">Export Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-white/5 transition-colors">
                    {/* Session & File */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white max-w-xs truncate">{s.filename}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{s.id.slice(0, 18)}...</div>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 text-slate-400">
                      {new Date(s.created_at).toLocaleDateString()} {new Date(s.created_at).toLocaleTimeString()}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${
                          s.status === "completed"
                            ? "bg-emerald-950 text-emerald-400 border border-emerald-500/30"
                            : s.status === "processing"
                            ? "bg-cyan-950 text-cyan-400 border border-cyan-500/30 animate-pulse"
                            : "bg-red-950 text-red-400 border border-red-500/30"
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>

                    {/* Vehicle Count */}
                    <td className="py-3.5 px-4 text-center font-bold text-white text-sm">
                      {s.total_vehicle_count}
                    </td>

                    {/* Congestion */}
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`font-semibold ${
                          s.congestion_level === "Low"
                            ? "text-emerald-400"
                            : s.congestion_level === "Moderate"
                            ? "text-amber-400"
                            : "text-red-400"
                        }`}
                      >
                        {s.congestion_level}
                      </span>
                    </td>

                    {/* Flow Rate */}
                    <td className="py-3.5 px-4 text-center text-slate-300">
                      {s.flow_rate_vpm.toFixed(1)}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Open in Dashboard */}
                        <Link
                          href={`/dashboard?session=${s.id}`}
                          className="p-1.5 rounded-lg bg-[#101925] border border-white/10 hover:border-cyan-400 text-slate-300 hover:text-white"
                          title="Open in Analytics Dashboard"
                        >
                          <Eye className="w-3.5 h-3.5 text-cyan-400" />
                        </Link>

                        {/* Download CSV */}
                        <a
                          href={`/api/reports/${s.id}/csv`}
                          className="p-1.5 rounded-lg bg-[#101925] border border-white/10 hover:border-cyan-400 text-slate-300 hover:text-white"
                          title="Download CSV Telemetry"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                        </a>

                        {/* Download PDF */}
                        <a
                          href={`/api/reports/${s.id}/pdf`}
                          className="p-1.5 rounded-lg bg-indigo-950 border border-indigo-500/40 hover:border-indigo-400 text-indigo-300 hover:text-white"
                          title="Download Styled Executive PDF"
                        >
                          <FileText className="w-3.5 h-3.5 text-indigo-400" />
                        </a>

                        {/* Delete Session */}
                        <button
                          onClick={() => handleDelete(s.id)}
                          disabled={deletingId === s.id}
                          className="p-1.5 rounded-lg bg-[#101925] border border-white/10 hover:border-red-500/50 text-slate-400 hover:text-red-400 transition-colors"
                          title="Delete Session"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
