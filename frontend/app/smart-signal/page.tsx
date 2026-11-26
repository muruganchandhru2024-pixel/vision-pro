"use client";

import React, { useState, useEffect } from "react";
import {
  TrafficCone,
  Sliders,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  TrendingDown,
  Zap,
  Info
} from "lucide-react";
import { getSignalRecommendation } from "@/lib/api";
import { DEMO_SIGNAL_RESPONSE } from "@/lib/demoData";
import { SignalRecommendationResponse } from "@/types";

export default function SmartSignalPage() {
  // Input demands
  const [northDemand, setNorthDemand] = useState<number>(45);
  const [southDemand, setSouthDemand] = useState<number>(38);
  const [eastDemand, setEastDemand] = useState<number>(18);
  const [westDemand, setWestDemand] = useState<number>(15);

  const [minGreen, setMinGreen] = useState<number>(15);
  const [maxGreen, setMaxGreen] = useState<number>(60);
  const [yellow, setYellow] = useState<number>(4);
  const [allRed, setAllRed] = useState<number>(2);

  const [recommendation, setRecommendation] = useState<SignalRecommendationResponse>(DEMO_SIGNAL_RESPONSE);
  const [loading, setLoading] = useState<boolean>(false);

  // Live Simulation state
  const [activePhaseIndex, setActivePhaseIndex] = useState<number>(0);
  const [countdown, setCountdown] = useState<number>(38);
  const [subState, setSubState] = useState<"green" | "yellow" | "all_red">("green");

  // Fetch recommendation on parameter change
  useEffect(() => {
    fetchRecommendation();
  }, [northDemand, southDemand, eastDemand, westDemand, minGreen, maxGreen, yellow, allRed]);

  const fetchRecommendation = async () => {
    setLoading(true);
    try {
      const res = await getSignalRecommendation({
        north_demand: northDemand,
        south_demand: southDemand,
        east_demand: eastDemand,
        west_demand: westDemand,
        min_green: minGreen,
        max_green: maxGreen,
        yellow_duration: yellow,
        all_red_duration: allRed
      });
      setRecommendation(res);
      setCountdown(res.recommended_durations.north_south_green);
    } catch {
      setRecommendation(DEMO_SIGNAL_RESPONSE);
    } finally {
      setLoading(false);
    }
  };

  // Phase countdown timer ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Switch phase state
          if (subState === "green") {
            setSubState("yellow");
            return yellow;
          } else if (subState === "yellow") {
            setSubState("all_red");
            return allRed;
          } else {
            // Move to next phase
            const nextIdx = (activePhaseIndex + 1) % 2;
            setActivePhaseIndex(nextIdx);
            setSubState("green");
            return nextIdx === 0
              ? recommendation.recommended_durations.north_south_green
              : recommendation.recommended_durations.east_west_green;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [subState, activePhaseIndex, recommendation, yellow, allRed]);

  const isNSGreen = activePhaseIndex === 0 && subState === "green";
  const isNSYellow = activePhaseIndex === 0 && subState === "yellow";
  const isEWGreen = activePhaseIndex === 1 && subState === "green";
  const isEWYellow = activePhaseIndex === 1 && subState === "yellow";

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-['Space_Grotesk'] text-white">
              Adaptive Signal Timing Simulator
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 font-semibold flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              WEBSTER OPTIMIZER
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Simulates dynamic cycle splits and green time reallocation based on directional vehicle queues.
          </p>
        </div>

        {/* Safety Guarantee Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#101925] border border-emerald-500/30 text-xs font-mono text-emerald-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>CONFLICT-FREE PHASE ENFORCEMENT</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Intersection Visualizer (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/30 relative flex flex-col items-center justify-center min-h-[460px] overflow-hidden">
            {/* Top Phase Status Bar */}
            <div className="w-full flex items-center justify-between pb-4 border-b border-white/10 mb-4 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">ACTIVE PHASE:</span>
                <span className="text-white font-bold">
                  {activePhaseIndex === 0 ? "PHASE 1 (NORTH-SOUTH)" : "PHASE 2 (EAST-WEST)"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">STATE:</span>
                <span
                  className={`font-bold uppercase ${
                    subState === "green"
                      ? "text-emerald-400"
                      : subState === "yellow"
                      ? "text-amber-400"
                      : "text-red-400"
                  }`}
                >
                  {subState} ({countdown}s)
                </span>
              </div>
            </div>

            {/* 4-Way Intersection Diagram */}
            <div className="relative w-80 h-80 flex items-center justify-center">
              {/* Vertical Road (North-South) */}
              <div className="absolute w-24 h-full bg-[#101925] border-x border-cyan-500/30 flex flex-col justify-between items-center py-2">
                {/* Northbound Traffic Queue */}
                <div className="text-center font-mono text-[11px] space-y-1">
                  <div className="flex items-center justify-center gap-1 text-slate-300 font-bold">
                    <ArrowDown className="w-3.5 h-3.5 text-cyan-400" />
                    <span>NORTH</span>
                  </div>
                  <div className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                    {northDemand} Q
                  </div>
                </div>

                {/* Southbound Traffic Queue */}
                <div className="text-center font-mono text-[11px] space-y-1">
                  <div className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                    {southDemand} Q
                  </div>
                  <div className="flex items-center justify-center gap-1 text-slate-300 font-bold">
                    <ArrowUp className="w-3.5 h-3.5 text-cyan-400" />
                    <span>SOUTH</span>
                  </div>
                </div>
              </div>

              {/* Horizontal Road (East-West) */}
              <div className="absolute h-24 w-full bg-[#101925] border-y border-cyan-500/30 flex justify-between items-center px-2">
                {/* Westbound Traffic Queue */}
                <div className="text-center font-mono text-[11px] space-y-1">
                  <div className="flex items-center justify-center gap-1 text-slate-300 font-bold">
                    <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
                    <span>WEST</span>
                  </div>
                  <div className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                    {westDemand} Q
                  </div>
                </div>

                {/* Eastbound Traffic Queue */}
                <div className="text-center font-mono text-[11px] space-y-1">
                  <div className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                    {eastDemand} Q
                  </div>
                  <div className="flex items-center justify-center gap-1 text-slate-300 font-bold">
                    <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
                    <span>EAST</span>
                  </div>
                </div>
              </div>

              {/* Center Intersection Box & Traffic Lights */}
              <div className="relative w-24 h-24 bg-[#0B111B] border border-cyan-500/40 z-10 flex flex-col items-center justify-center">
                {/* North-South Signal Lights */}
                <div className="flex gap-1.5 mb-2">
                  <div className={`w-3.5 h-3.5 rounded-full border border-black ${isNSGreen ? "bg-emerald-400 shadow-[0_0_10px_#22C55E]" : "bg-emerald-950/40"}`} />
                  <div className={`w-3.5 h-3.5 rounded-full border border-black ${isNSYellow ? "bg-amber-400 shadow-[0_0_10px_#F59E0B]" : "bg-amber-950/40"}`} />
                  <div className={`w-3.5 h-3.5 rounded-full border border-black ${!isNSGreen && !isNSYellow ? "bg-red-500 shadow-[0_0_10px_#EF4444]" : "bg-red-950/40"}`} />
                </div>

                <div className="font-mono text-xl font-extrabold text-white">
                  {countdown}s
                </div>

                {/* East-West Signal Lights */}
                <div className="flex gap-1.5 mt-2">
                  <div className={`w-3.5 h-3.5 rounded-full border border-black ${isEWGreen ? "bg-emerald-400 shadow-[0_0_10px_#22C55E]" : "bg-emerald-950/40"}`} />
                  <div className={`w-3.5 h-3.5 rounded-full border border-black ${isEWYellow ? "bg-amber-400 shadow-[0_0_10px_#F59E0B]" : "bg-amber-950/40"}`} />
                  <div className={`w-3.5 h-3.5 rounded-full border border-black ${!isEWGreen && !isEWYellow ? "bg-red-500 shadow-[0_0_10px_#EF4444]" : "bg-red-950/40"}`} />
                </div>
              </div>
            </div>

            {/* Explanation Strip */}
            <div className="w-full mt-4 p-3 rounded-xl bg-[#101925] border border-cyan-500/20 text-xs font-mono text-slate-300">
              <span className="text-cyan-400 font-bold">REASONING: </span>
              {recommendation.explanation}
            </div>
          </div>

          {/* Efficiency Comparison Bar */}
          <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20 space-y-4">
            <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider">
              Fixed vs Adaptive Timing Performance
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#101925] border border-white/5 space-y-1">
                <div className="text-[11px] font-mono text-slate-400">ESTIMATED DELAY REDUCTION</div>
                <div className="text-2xl font-extrabold font-['Space_Grotesk'] text-emerald-400">
                  -{recommendation.estimated_wait_reduction_pct}%
                </div>
                <div className="text-[10px] text-slate-500 font-mono">Vs Standard 30s Fixed Split</div>
              </div>

              <div className="p-4 rounded-xl bg-[#101925] border border-white/5 space-y-1">
                <div className="text-[11px] font-mono text-slate-400">THROUGHPUT GAIN</div>
                <div className="text-2xl font-extrabold font-['Space_Grotesk'] text-[#00E5FF]">
                  +{recommendation.throughput_gain_pct}%
                </div>
                <div className="text-[10px] text-slate-500 font-mono">Arterial Capacity Clearance</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Demand Sliders (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20 space-y-5">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#00E5FF]" />
              <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider">
                Directional Demand Inputs
              </h3>
            </div>

            {/* North Demand Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">Northbound Approach Queue</span>
                <span className="text-[#00E5FF] font-bold">{northDemand} veh</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                value={northDemand}
                onChange={(e) => setNorthDemand(parseInt(e.target.value))}
                className="w-full accent-[#00E5FF] cursor-pointer"
              />
            </div>

            {/* South Demand Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">Southbound Approach Queue</span>
                <span className="text-[#00E5FF] font-bold">{southDemand} veh</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                value={southDemand}
                onChange={(e) => setSouthDemand(parseInt(e.target.value))}
                className="w-full accent-[#00E5FF] cursor-pointer"
              />
            </div>

            {/* East Demand Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">Eastbound Approach Queue</span>
                <span className="text-amber-400 font-bold">{eastDemand} veh</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                value={eastDemand}
                onChange={(e) => setEastDemand(parseInt(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            {/* West Demand Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">Westbound Approach Queue</span>
                <span className="text-amber-400 font-bold">{westDemand} veh</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                value={westDemand}
                onChange={(e) => setWestDemand(parseInt(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Timing Limits */}
          <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20 space-y-4">
            <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider">
              Safety & Clearance Limits
            </h3>

            <div className="grid grid-cols-2 gap-4 text-xs font-mono">
              <div className="space-y-1">
                <span className="text-slate-400">Min Green</span>
                <input
                  type="number"
                  min="10"
                  max="30"
                  value={minGreen}
                  onChange={(e) => setMinGreen(parseInt(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#101925] border border-white/10 text-white"
                />
              </div>

              <div className="space-y-1">
                <span className="text-slate-400">Max Green</span>
                <input
                  type="number"
                  min="30"
                  max="90"
                  value={maxGreen}
                  onChange={(e) => setMaxGreen(parseInt(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#101925] border border-white/10 text-white"
                />
              </div>

              <div className="space-y-1">
                <span className="text-slate-400">Yellow Duration</span>
                <input
                  type="number"
                  min="3"
                  max="6"
                  value={yellow}
                  onChange={(e) => setYellow(parseInt(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#101925] border border-white/10 text-white"
                />
              </div>

              <div className="space-y-1">
                <span className="text-slate-400">All-Red Clearance</span>
                <input
                  type="number"
                  min="1"
                  max="4"
                  value={allRed}
                  onChange={(e) => setAllRed(parseInt(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#101925] border border-white/10 text-white"
                />
              </div>
            </div>
          </div>

          {/* Decision Support Disclaimer */}
          <div className="p-4 rounded-xl bg-[#101925] border border-amber-500/30 text-xs font-mono text-amber-300 space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <Info className="w-4 h-4" />
              <span>DECISION-SUPPORT NOTICE</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              This module operates as an interactive optimization simulator. It is not connected to physical municipal signal hardware. Wait time reductions reflect mathematical Webster delay comparisons.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
