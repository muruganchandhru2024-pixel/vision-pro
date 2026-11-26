"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Cpu,
  Upload,
  Play,
  Square,
  Download,
  CheckCircle2,
  AlertCircle,
  FileVideo,
  Image as ImageIcon,
  Sliders,
  RefreshCw,
  Eye,
  Check
} from "lucide-react";
import {
  startVideoAnalysis,
  getAnalysisStatus,
  cancelAnalysis,
  detectImageFile,
  getBackendHealth
} from "@/lib/api";
import { ImageDetectionResponse } from "@/types";

export default function DetectionLabPage() {
  const [file, setFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<"video" | "image" | "sample">("video");
  const [useSample, setUseSample] = useState<boolean>(false);
  const [confidence, setConfidence] = useState<number>(0.35);
  const [selectedClasses, setSelectedClasses] = useState<string[]>([
    "car",
    "motorcycle",
    "bus",
    "truck",
    "bicycle"
  ]);

  // Video analysis state
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [currentFps, setCurrentFps] = useState<number>(0);
  const [totalCrossed, setTotalCrossed] = useState<number>(0);
  const [status, setStatus] = useState<string>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [heatmapUrl, setHeatmapUrl] = useState<string | null>(null);

  // Image detection state
  const [imageResult, setImageResult] = useState<ImageDetectionResponse | null>(null);

  // Device & Backend info
  const [backendDevice, setBackendDevice] = useState<string>("cpu");

  // File drag & drop ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getBackendHealth()
      .then((data) => setBackendDevice(data.device || "cpu"))
      .catch(() => setBackendDevice("offline"));
  }, []);

  // Poll analysis progress while processing
  useEffect(() => {
    if (!sessionId || !isProcessing) return;

    const interval = setInterval(async () => {
      try {
        const s = await getAnalysisStatus(sessionId);
        setProgress(s.progress);
        setCurrentFps(s.current_fps);
        setTotalCrossed(s.total_vehicle_count);
        setStatus(s.status);

        if (s.status === "completed") {
          setIsProcessing(false);
          setOutputUrl(`/api/analyses/${sessionId}/output`);
          setHeatmapUrl(`/api/analyses/${sessionId}/heatmap`);
          clearInterval(interval);
        } else if (s.status === "failed" || s.status === "cancelled") {
          setIsProcessing(false);
          setErrorMsg(s.error_message || `Analysis ${s.status}`);
          clearInterval(interval);
        }
      } catch (err: any) {
        console.error("Status polling error:", err);
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [sessionId, isProcessing]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setUseSample(false);
      setImageResult(null);
      setOutputUrl(null);
      setErrorMsg(null);
      const ext = selected.name.split(".").pop()?.toLowerCase();
      if (["jpg", "jpeg", "png", "webp"].includes(ext || "")) {
        setFileType("image");
      } else {
        setFileType("video");
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0];
      setFile(selected);
      setUseSample(false);
      setImageResult(null);
      setOutputUrl(null);
      setErrorMsg(null);
      const ext = selected.name.split(".").pop()?.toLowerCase();
      if (["jpg", "jpeg", "png", "webp"].includes(ext || "")) {
        setFileType("image");
      } else {
        setFileType("video");
      }
    }
  };

  const toggleClass = (cls: string) => {
    setSelectedClasses((prev) =>
      prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls]
    );
  };

  const handleStartAnalysis = async () => {
    setErrorMsg(null);
    setOutputUrl(null);
    setImageResult(null);

    if (fileType === "image" && file) {
      // Execute Single Image YOLO Inference
      setIsProcessing(true);
      setStatus("processing");
      try {
        const res = await detectImageFile(file, confidence, selectedClasses.join(","));
        setImageResult(res);
        setStatus("completed");
      } catch (err: any) {
        setErrorMsg(err.message || "Image inference failed");
        setStatus("failed");
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    // Execute Video Analysis
    const fd = new FormData();
    if (useSample) {
      fd.append("use_sample", "true");
      fd.append("sample_name", "sample_traffic.mp4");
    } else {
      if (!file) {
        setErrorMsg("Please upload a video or click 'Use Bundled Sample'.");
        return;
      }
      fd.append("file", file);
    }

    fd.append("confidence_threshold", confidence.toString());
    fd.append("vehicle_classes", selectedClasses.join(","));
    fd.append("counting_line_p1_x", "0.0");
    fd.append("counting_line_p1_y", "0.55");
    fd.append("counting_line_p2_x", "1.0");
    fd.append("counting_line_p2_y", "0.55");

    setIsProcessing(true);
    setStatus("processing");
    setProgress(0);

    try {
      const session = await startVideoAnalysis(fd);
      setSessionId(session.id);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to start analysis");
      setIsProcessing(false);
      setStatus("failed");
    }
  };

  const handleCancel = async () => {
    if (sessionId) {
      await cancelAnalysis(sessionId);
      setIsProcessing(false);
      setStatus("cancelled");
    }
  };

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-['Space_Grotesk'] text-white">
              AI Detection Lab
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-cyan-950/80 text-[#00E5FF] border border-cyan-500/40 font-semibold">
              GENUINE YOLOv8
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Execute real-time computer vision inference on uploaded traffic footage or images.
          </p>
        </div>

        {/* Inference Device Badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#101925] border border-cyan-500/30 text-xs font-mono">
          <span className="text-slate-400">INFERENCE DEVICE:</span>
          <span className="font-bold text-[#00E5FF] uppercase">{backendDevice}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input Dropzone & Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Dropzone Card */}
          <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider">
                Select Footage Source
              </h3>
              <button
                onClick={() => {
                  setUseSample(true);
                  setFile(null);
                  setFileType("video");
                  setImageResult(null);
                  setOutputUrl(null);
                  setErrorMsg(null);
                }}
                className={`text-[11px] font-mono px-2.5 py-1 rounded-lg border transition-all ${
                  useSample
                    ? "bg-[#00E5FF] text-black border-cyan-400 font-bold"
                    : "bg-[#101925] text-cyan-300 border-cyan-500/30 hover:bg-cyan-500/10"
                }`}
              >
                Use Bundled Sample Video
              </button>
            </div>

            {/* Drag & Drop Area */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-8 rounded-xl border-2 border-dashed cursor-pointer text-center transition-all ${
                useSample
                  ? "border-cyan-500/30 bg-cyan-950/10"
                  : file
                  ? "border-[#00E5FF] bg-[#101925]"
                  : "border-slate-700 hover:border-cyan-500/50 bg-[#101925]/50"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/avi,video/quicktime,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />

              {useSample ? (
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-950 border border-cyan-500/40 text-[#00E5FF] flex items-center justify-center mx-auto">
                    <FileVideo className="w-6 h-6" />
                  </div>
                  <div className="text-sm font-bold text-white font-mono">sample_traffic.mp4</div>
                  <div className="text-[11px] text-cyan-400 font-mono">Bundled 4-Lane Highway Dataset</div>
                </div>
              ) : file ? (
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-[#101925] border border-cyan-500/50 text-[#00E5FF] flex items-center justify-center mx-auto">
                    {fileType === "image" ? <ImageIcon className="w-6 h-6" /> : <FileVideo className="w-6 h-6" />}
                  </div>
                  <div className="text-sm font-bold text-white truncate max-w-xs mx-auto font-mono">
                    {file.name}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB • {fileType.toUpperCase()}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-[#101925] border border-white/10 text-slate-400 flex items-center justify-center mx-auto">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="text-sm font-bold text-white">Click or drag & drop video or image</div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    Supports MP4, AVI, MOV, JPG, PNG (Max 150MB)
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Model Inference Parameters Card */}
          <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/20 space-y-5">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#00E5FF]" />
              <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider">
                Detection Parameters
              </h3>
            </div>

            {/* Confidence Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-300">Confidence Threshold</span>
                <span className="text-[#00E5FF] font-bold">{Math.round(confidence * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.15"
                max="0.85"
                step="0.05"
                value={confidence}
                onChange={(e) => setConfidence(parseFloat(e.target.value))}
                className="w-full accent-[#00E5FF] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>More Detections (0.15)</span>
                <span>High Precision (0.85)</span>
              </div>
            </div>

            {/* Vehicle Classes Checkboxes */}
            <div className="space-y-2">
              <div className="text-xs font-mono text-slate-300">Target Vehicle Classes</div>
              <div className="grid grid-cols-2 gap-2">
                {["car", "motorcycle", "bus", "truck", "bicycle"].map((cls) => {
                  const isChecked = selectedClasses.includes(cls);
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => toggleClass(cls)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-mono transition-all border ${
                        isChecked
                          ? "bg-cyan-500/15 border-cyan-500/40 text-white"
                          : "bg-[#101925] border-white/5 text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${isChecked ? "bg-[#00E5FF] border-[#00E5FF] text-black" : "border-slate-600"}`}>
                        {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </div>
                      <span className="capitalize">{cls}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex items-center gap-3">
              {!isProcessing ? (
                <button
                  onClick={handleStartAnalysis}
                  disabled={!file && !useSample}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-[#00E5FF] text-black hover:bg-cyan-300 disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,229,255,0.3)] transition-all font-mono"
                >
                  <Play className="w-4 h-4 fill-black" />
                  <span>START AI INFERENCE</span>
                </button>
              ) : (
                <button
                  onClick={handleCancel}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-red-600 text-white hover:bg-red-500 transition-all font-mono"
                >
                  <Square className="w-4 h-4 fill-white" />
                  <span>CANCEL ANALYSIS</span>
                </button>
              )}
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-center gap-2 font-mono">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Processing & Video Output (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active Processing Card */}
          {isProcessing && (
            <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-[#00E5FF] animate-spin" />
                  <span className="text-sm font-bold font-mono text-white">
                    PROCESSING VIDEO FRAMES...
                  </span>
                </div>
                <span className="text-xs font-mono text-cyan-400 font-bold">{progress.toFixed(1)}%</span>
              </div>

              {/* Progress Bar */}
              <div className="h-2 w-full bg-[#101925] rounded-full overflow-hidden border border-white/10">
                <div
                  className="h-full bg-gradient-to-r from-[#00E5FF] to-[#6366F1] transition-all duration-300 shadow-[0_0_12px_#00E5FF]"
                  style={{ width: `${Math.max(5, progress)}%` }}
                />
              </div>

              {/* Telemetry Chips */}
              <div className="grid grid-cols-3 gap-3 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-[#101925] border border-white/10">
                  <div className="text-slate-500 text-[10px]">INFERENCE SPEED</div>
                  <div className="text-white font-bold">{currentFps.toFixed(1)} FPS</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#101925] border border-white/10">
                  <div className="text-slate-500 text-[10px]">CROSSED VEHICLES</div>
                  <div className="text-white font-bold">{totalCrossed}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#101925] border border-white/10">
                  <div className="text-slate-500 text-[10px]">MODEL BACKBONE</div>
                  <div className="text-cyan-400 font-bold">YOLOv8n (CPU)</div>
                </div>
              </div>
            </div>
          )}

          {/* Video Output Player / Comparison */}
          {outputUrl ? (
            <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-base font-bold font-['Space_Grotesk'] text-white">
                    Annotated Video Result
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={outputUrl}
                    download
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101925] border border-cyan-500/30 hover:border-cyan-400 text-xs font-mono text-cyan-300 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download MP4</span>
                  </a>
                </div>
              </div>

              {/* Video Player */}
              <div className="rounded-xl overflow-hidden bg-black border border-white/10 aspect-video">
                <video
                  src={outputUrl}
                  controls
                  autoPlay
                  loop
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Heatmap Preview if available */}
              {heatmapUrl && (
                <div className="pt-2 flex items-center justify-between text-xs font-mono text-slate-400 border-t border-white/10">
                  <span>Spatial heatmap generated for this session</span>
                  <Link
                    href={`/heatmap?session=${sessionId}`}
                    className="text-[#00E5FF] hover:underline flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View In Heatmap Viewer →</span>
                  </Link>
                </div>
              )}
            </div>
          ) : imageResult ? (
            /* Image Detection Result */
            <div className="p-6 rounded-2xl bg-[#0B111B] border border-cyan-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-base font-bold font-['Space_Grotesk'] text-white">
                    Annotated Image Result
                  </h3>
                </div>
                <span className="text-xs font-mono text-cyan-400">
                  {imageResult.total_count} Vehicles Detected ({imageResult.inference_time_ms} ms)
                </span>
              </div>

              {/* Annotated Image */}
              <div className="rounded-xl overflow-hidden bg-black border border-white/10">
                <img
                  src={imageResult.annotated_image_url}
                  alt="Annotated detection"
                  className="w-full h-auto object-contain"
                />
              </div>

              {/* Detections Inspector Table */}
              <div className="space-y-2">
                <h4 className="text-xs font-mono uppercase text-slate-400">
                  Detected Objects Inspector
                </h4>
                <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                  {imageResult.detections.map((d, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2 rounded-lg bg-[#101925] text-xs font-mono border border-white/5"
                    >
                      <span className="capitalize text-white">#{d.track_id} {d.class_name}</span>
                      <span className="text-[#00E5FF]">{Math.round(d.confidence * 100)}% Conf</span>
                      <span className="text-slate-500 text-[10px]">
                        [{Math.round(d.bbox.x1)}, {Math.round(d.bbox.y1)}, {Math.round(d.bbox.x2)}, {Math.round(d.bbox.y2)}]
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Placeholder / Standby State */
            <div className="p-12 rounded-2xl bg-[#0B111B] border border-white/5 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-[#101925] border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
                <Cpu className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold font-['Space_Grotesk'] text-white">
                Inference Engine Standby
              </h3>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                Upload a video/image or click &quot;Use Bundled Sample Video&quot;, configure your confidence threshold, and start real AI analysis.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
