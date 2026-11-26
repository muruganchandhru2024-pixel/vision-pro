"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Video,
  Camera,
  Square,
  Play,
  Pause,
  Sliders,
  Shield,
  Download,
  AlertCircle,
  Eye,
  Activity,
  Layers
} from "lucide-react";
import { detectLiveFrame } from "@/lib/api";

export default function LiveMonitoringPage() {
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [confidence, setConfidence] = useState<number>(0.35);
  const [targetFps, setTargetFps] = useState<number>(3); // 1-10 FPS for controlled HTTP inference
  const [selectedSource, setSelectedSource] = useState<"webcam" | "simulation">("webcam");

  // Telemetry
  const [visibleCount, setVisibleCount] = useState<number>(0);
  const [classCounts, setClassCounts] = useState<Record<string, number>>({});
  const [inferenceTimeMs, setInferenceTimeMs] = useState<number>(0);
  const [annotatedFrame, setAnnotatedFrame] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const loopRef = useRef<NodeJS.Timeout | null>(null);

  // Stop camera tracks cleanly on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
      setIsPaused(false);
    } catch (err: any) {
      console.error("Camera access failed:", err);
      setErrorMsg("Camera access denied or device unavailable. Please ensure permissions are granted.");
    }
  };

  const stopCamera = () => {
    if (loopRef.current) {
      clearInterval(loopRef.current);
      loopRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setAnnotatedFrame(null);
  };

  // Inference capture loop
  useEffect(() => {
    if (!cameraActive || isPaused) {
      if (loopRef.current) clearInterval(loopRef.current);
      return;
    }

    const intervalMs = Math.round(1000 / targetFps);
    loopRef.current = setInterval(async () => {
      if (!videoRef.current || !canvasRef.current || videoRef.current.readyState < 2) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = 640;
      canvas.height = 480;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, 640, 480);

      const base64Data = canvas.toDataURL("image/jpeg", 0.7);

      try {
        const resp = await detectLiveFrame(base64Data, confidence);
        setAnnotatedFrame(resp.annotated_image_base64);
        setVisibleCount(resp.visible_count);
        setClassCounts(resp.counts_by_class);
        setInferenceTimeMs(resp.inference_time_ms);
      } catch (err) {
        console.error("Live frame inference error:", err);
      }
    }, intervalMs);

    return () => {
      if (loopRef.current) clearInterval(loopRef.current);
    };
  }, [cameraActive, isPaused, targetFps, confidence]);

  const captureSnapshot = () => {
    if (!annotatedFrame) return;
    const link = document.createElement("a");
    link.href = annotatedFrame;
    link.download = `visionflow_snapshot_${Date.now()}.jpg`;
    link.click();
  };

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hidden processing canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-['Space_Grotesk'] text-white">
              Live Edge Monitoring
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-cyan-950/80 text-[#00E5FF] border border-cyan-500/40 font-semibold flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${cameraActive ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`} />
              {cameraActive ? (isPaused ? "INFERENCE PAUSED" : "ACTIVE STREAM") : "FEED OFFLINE"}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Execute real-time YOLOv8 inference directly on browser camera frames with explicit privacy control.
          </p>
        </div>

        {/* Source selector */}
        <div className="flex items-center gap-2 p-1 rounded-xl bg-[#101925] border border-white/10 text-xs font-mono">
          <button
            onClick={() => setSelectedSource("webcam")}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              selectedSource === "webcam" ? "bg-cyan-500/20 text-[#00E5FF] font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            Local Device Camera
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Video Viewport (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-black border border-cyan-500/30 aspect-video flex items-center justify-center shadow-[0_0_40px_rgba(0,229,255,0.08)]">
            {/* Raw video element (hidden when annotated frame is active) */}
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full h-full object-contain ${annotatedFrame ? "hidden" : "block"}`}
            />

            {/* Annotated HUD frame from backend */}
            {annotatedFrame && (
              <img
                src={annotatedFrame}
                alt="Live AI Annotated Feed"
                className="w-full h-full object-contain"
              />
            )}

            {/* Offline Standby Placeholder */}
            {!cameraActive && (
              <div className="p-8 text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-[#101925] border border-white/10 text-slate-400 flex items-center justify-center mx-auto">
                  <Camera className="w-8 h-8 text-cyan-400" />
                </div>
                <h3 className="text-base font-bold font-['Space_Grotesk'] text-white">
                  Camera Stream Disconnected
                </h3>
                <p className="text-xs text-slate-400 max-w-sm">
                  Click &quot;Start Camera&quot; to authorize local device camera access. Frames are processed through your local VisionFlow AI backend.
                </p>
              </div>
            )}

            {/* Overlay Privacy Notice Badge */}
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#05070B]/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-slate-400">
              <Shield className="w-3 h-3 text-emerald-400" />
              <span>Edge Privacy • No Facial or Identity Tracking</span>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#0B111B] border border-cyan-500/20">
            <div className="flex items-center gap-2">
              {!cameraActive ? (
                <button
                  onClick={startCamera}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#00E5FF] text-black hover:bg-cyan-300 transition-colors font-mono"
                >
                  <Camera className="w-4 h-4 fill-black" />
                  <span>START CAMERA</span>
                </button>
              ) : (
                <>
                  <button
                    onClick={stopCamera}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-500 transition-colors font-mono"
                  >
                    <Square className="w-3.5 h-3.5 fill-white" />
                    <span>STOP CAMERA</span>
                  </button>

                  <button
                    onClick={() => setIsPaused(!isPaused)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-mono bg-[#101925] border border-white/10 text-slate-300 hover:text-white transition-colors"
                  >
                    {isPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5 text-amber-400" />}
                    <span>{isPaused ? "RESUME INFERENCE" : "PAUSE INFERENCE"}</span>
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={captureSnapshot}
                disabled={!annotatedFrame}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono bg-[#101925] border border-cyan-500/30 text-cyan-300 hover:border-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Capture Frame</span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-center gap-2 font-mono">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Right Column: Settings & Live Telemetry (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Live Telemetry Card */}
          <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20 space-y-4">
            <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider">
              Real-Time Telemetry
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-[#101925] border border-white/10">
                <div className="text-slate-500 text-[10px]">VISIBLE OBJECTS</div>
                <div className="text-2xl font-bold text-white mt-1">{visibleCount}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#101925] border border-white/10">
                <div className="text-slate-500 text-[10px]">INFERENCE TIME</div>
                <div className="text-2xl font-bold text-[#00E5FF] mt-1">{inferenceTimeMs} ms</div>
              </div>
            </div>

            {/* Object Category Breakdown */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <div className="text-xs font-mono text-slate-400 uppercase">Class Breakdown</div>
              {Object.keys(classCounts).length === 0 ? (
                <div className="text-xs font-mono text-slate-600 py-2">
                  No target vehicles in active frame.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {Object.entries(classCounts).map(([cat, count]) => (
                    <div
                      key={cat}
                      className="flex items-center justify-between p-2 rounded-lg bg-[#101925] text-xs font-mono border border-white/5"
                    >
                      <span className="capitalize text-slate-200">{cat}</span>
                      <span className="font-bold text-[#00E5FF]">{count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Configuration Controls */}
          <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20 space-y-4">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#00E5FF]" />
              <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider">
                Stream Controls
              </h3>
            </div>

            {/* Frame rate sampling slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-300">Target Sampling Rate</span>
                <span className="text-[#00E5FF] font-bold">{targetFps} FPS</span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                step="1"
                value={targetFps}
                onChange={(e) => setTargetFps(parseInt(e.target.value))}
                className="w-full accent-[#00E5FF] cursor-pointer"
              />
              <div className="text-[10px] text-slate-500 font-mono">
                Lower FPS reduces CPU and network load on client.
              </div>
            </div>

            {/* Confidence threshold slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-300">Confidence Threshold</span>
                <span className="text-[#00E5FF] font-bold">{Math.round(confidence * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.15"
                max="0.80"
                step="0.05"
                value={confidence}
                onChange={(e) => setConfidence(parseFloat(e.target.value))}
                className="w-full accent-[#00E5FF] cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
