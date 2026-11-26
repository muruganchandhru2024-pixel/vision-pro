"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import {
  LayoutDashboard,
  Cpu,
  Video,
  Flame,
  TrafficCone,
  FileText,
  Layers,
  BookOpen,
  Menu,
  X,
  Search,
  Activity,
  Sparkles
} from "lucide-react";
import { getBackendHealth } from "@/lib/api";

const NAV_LINKS = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "AI Detection", href: "/detection", icon: Cpu },
  { name: "Monitoring", href: "/monitoring", icon: Video },
  { name: "Heatmap", href: "/heatmap", icon: Flame },
  { name: "Smart Signal", href: "/smart-signal", icon: TrafficCone },
  { name: "Reports", href: "/reports", icon: FileText },
  { name: "Architecture", href: "/architecture", icon: Layers },
  { name: "Case Study", href: "/project", icon: Sparkles },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [aiDevice, setAiDevice] = useState<string>("cpu");

  useEffect(() => {
    let isMounted = true;
    getBackendHealth()
      .then((data) => {
        if (isMounted) {
          setBackendStatus(data.status === "healthy" ? "online" : "offline");
          setAiDevice(data.device || "cpu");
        }
      })
      .catch(() => {
        if (isMounted) setBackendStatus("offline");
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-cyan-500/15 bg-[#05070B]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <Logo size="md" />

        {/* Center: Desktop Navigation */}
        <nav className="hidden xl:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? "bg-cyan-500/15 text-[#00E5FF] border border-cyan-500/30 shadow-[0_0_12px_rgba(0,229,255,0.15)]"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-[#00E5FF]" : "text-slate-400"}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Status & Quick Launch */}
        <div className="flex items-center gap-3">
          {/* Real AI Backend Status Pill */}
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#101925] border border-cyan-500/20 text-[11px] font-mono">
            <span
              className={`w-2 h-2 rounded-full ${
                backendStatus === "online"
                  ? "bg-[#22C55E] shadow-[0_0_8px_#22C55E]"
                  : backendStatus === "checking"
                  ? "bg-[#F59E0B] animate-pulse"
                  : "bg-[#EF4444]"
              }`}
            />
            <span className="text-slate-300">
              {backendStatus === "online" ? `AI ONLINE (${aiDevice.toUpperCase()})` : backendStatus === "checking" ? "CONNECTING..." : "DEMO READY"}
            </span>
          </div>

          {/* Command Palette Button */}
          <button
            onClick={() => {
              const event = new KeyboardEvent("keydown", {
                key: "k",
                ctrlKey: true,
                bubbles: true,
              });
              window.dispatchEvent(event);
            }}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#101925] border border-white/10 hover:border-cyan-500/40 text-slate-400 hover:text-white text-xs font-mono transition-all"
            title="Press Ctrl + K to open search"
          >
            <Search className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden md:inline">Search</span>
            <kbd className="hidden md:inline-block px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-slate-300">
              Ctrl K
            </kbd>
          </button>

          {/* Quick Action: AI Lab */}
          <Link
            href="/detection"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#00E5FF] to-[#6366F1] text-black hover:opacity-95 shadow-[0_0_15px_rgba(0,229,255,0.3)] transition-all font-mono"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>LAUNCH LAB</span>
          </Link>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden p-2 rounded-lg bg-[#101925] border border-cyan-500/20 text-slate-300 hover:text-white"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-b border-cyan-500/20 bg-[#0B111B] px-4 pt-2 pb-6 space-y-1">
          {NAV_LINKS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-cyan-500/15 text-[#00E5FF] border border-cyan-500/30"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4 text-cyan-400" />
                <span>{item.name}</span>
              </Link>
            );
          })}
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            <Link
              href="/docs"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm text-slate-400 hover:text-white"
            >
              <BookOpen className="w-4 h-4" />
              <span>Technical Documentation</span>
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm text-slate-400 hover:text-white"
            >
              <Activity className="w-4 h-4" />
              <span>Developer Information</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
