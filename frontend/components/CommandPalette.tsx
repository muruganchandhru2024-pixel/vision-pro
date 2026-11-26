"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  LayoutDashboard,
  Cpu,
  Video,
  Flame,
  TrafficCone,
  FileText,
  Layers,
  BookOpen,
  User,
  X,
  ExternalLink,
  Sparkles
} from "lucide-react";

interface CommandItem {
  id: string;
  title: string;
  category: "Navigation" | "Tools" | "Documentation";
  icon: React.ReactNode;
  path: string;
  badge?: string;
}

const COMMANDS: CommandItem[] = [
  { id: "dash", title: "Traffic Analytics Dashboard", category: "Navigation", icon: <LayoutDashboard className="w-4 h-4 text-cyan-400" />, path: "/dashboard", badge: "Core" },
  { id: "detect", title: "AI Detection Lab", category: "Navigation", icon: <Cpu className="w-4 h-4 text-cyan-400" />, path: "/detection", badge: "Live AI" },
  { id: "monitor", title: "Live Webcam Monitoring", category: "Navigation", icon: <Video className="w-4 h-4 text-indigo-400" />, path: "/monitoring" },
  { id: "heatmap", title: "Traffic Concentration Heatmap", category: "Tools", icon: <Flame className="w-4 h-4 text-amber-400" />, path: "/heatmap" },
  { id: "signal", title: "Smart Signal Timing Simulator", category: "Tools", icon: <TrafficCone className="w-4 h-4 text-green-400" />, path: "/smart-signal" },
  { id: "reports", title: "Analysis History & Reports", category: "Tools", icon: <FileText className="w-4 h-4 text-purple-400" />, path: "/reports" },
  { id: "arch", title: "System Architecture Flow", category: "Documentation", icon: <Layers className="w-4 h-4 text-cyan-400" />, path: "/architecture" },
  { id: "project", title: "Case Study & Engineering Portfolio", category: "Documentation", icon: <Sparkles className="w-4 h-4 text-amber-400" />, path: "/project", badge: "Recruiter" },
  { id: "docs", title: "Technical API & Setup Docs", category: "Documentation", icon: <BookOpen className="w-4 h-4 text-indigo-400" />, path: "/docs" },
  { id: "about", title: "Developer & Institution Profile", category: "Documentation", icon: <User className="w-4 h-4 text-slate-400" />, path: "/about" },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filtered = COMMANDS.filter((cmd) =>
    cmd.title.toLowerCase().includes(search.toLowerCase()) ||
    cmd.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (path: string) => {
    router.push(path);
    setOpen(false);
    setSearch("");
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/75 backdrop-blur-md">
      <div
        className="w-full max-w-xl rounded-2xl bg-[#0B111B] border border-cyan-500/30 shadow-[0_0_50px_rgba(0,229,255,0.2)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-cyan-500/20 bg-[#101925]/60">
          <Search className="w-5 h-5 text-cyan-400" />
          <input
            type="text"
            placeholder="Type a command or jump to page... (e.g. Detection, Signal, Architecture)"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            autoFocus
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 outline-none font-mono"
          />
          <button
            onClick={() => setOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-white/5">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500 font-mono">
              No matching routes found.
            </div>
          ) : (
            filtered.map((cmd, idx) => (
              <div
                key={cmd.id}
                onClick={() => handleSelect(cmd.path)}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors ${
                  selectedIndex === idx
                    ? "bg-cyan-500/15 border border-cyan-500/30 text-white"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-1.5 rounded-lg bg-[#101925] border border-white/10">
                    {cmd.icon}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{cmd.title}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{cmd.category}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {cmd.badge && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/30">
                      {cmd.badge}
                    </span>
                  )}
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="flex items-center justify-between px-4 py-2 bg-[#101925]/90 border-t border-cyan-500/10 text-[11px] font-mono text-slate-400">
          <div>Use <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white">↑</kbd> <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white">↓</kbd> to navigate</div>
          <div>Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white">ESC</kbd> to close</div>
        </div>
      </div>
    </div>
  );
}
