import {
  AnalysisSession,
  AnalysisMetricsResponse,
  SignalRecommendationRequest,
  SignalRecommendationResponse,
  ImageDetectionResponse
} from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export async function getBackendHealth(): Promise<{
  status: string;
  service: string;
  version: string;
  device: string;
  model_version: string;
  database: string;
  mode: string;
}> {
  const res = await fetch(`${API_BASE}/health`, { cache: "no-store" });
  if (!res.ok) throw new Error("Backend unhealthy or offline");
  return res.json();
}

export async function startVideoAnalysis(formData: FormData): Promise<AnalysisSession> {
  const res = await fetch(`${API_BASE}/analyses`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Analysis request failed" }));
    throw new Error(err.detail || "Analysis request failed");
  }
  return res.json();
}

export async function listAnalyses(): Promise<AnalysisSession[]> {
  const res = await fetch(`${API_BASE}/analyses`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch analyses");
  return res.json();
}

export async function getAnalysis(id: string): Promise<AnalysisSession> {
  const res = await fetch(`${API_BASE}/analyses/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Analysis session not found");
  return res.json();
}

export async function getAnalysisStatus(id: string): Promise<{
  id: string;
  status: string;
  progress: number;
  current_fps: number;
  total_vehicle_count: number;
  congestion_level: string;
  error_message?: string;
}> {
  const res = await fetch(`${API_BASE}/analyses/${id}/status`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch analysis status");
  return res.json();
}

export async function getAnalysisMetrics(id: string): Promise<AnalysisMetricsResponse> {
  const res = await fetch(`${API_BASE}/analyses/${id}/metrics`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch metrics");
  return res.json();
}

export async function cancelAnalysis(id: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/analyses/${id}/cancel`, { method: "POST" });
  if (!res.ok) return false;
  const data = await res.json();
  return data.cancelled ?? true;
}

export async function deleteAnalysis(id: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/analyses/${id}`, { method: "DELETE" });
  return res.ok;
}

export async function detectImageFile(
  file: File,
  confidence: number = 0.35,
  classes: string = "car,motorcycle,bus,truck,bicycle"
): Promise<ImageDetectionResponse> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("confidence_threshold", confidence.toString());
  fd.append("vehicle_classes", classes);

  const res = await fetch(`${API_BASE}/detect/image`, {
    method: "POST",
    body: fd,
  });
  if (!res.ok) throw new Error("Image detection failed");
  return res.json();
}

export async function detectLiveFrame(
  base64Image: string,
  confidence: number = 0.35,
  classes: string[] = ["car", "motorcycle", "bus", "truck", "bicycle"]
): Promise<{
  annotated_image_base64: string;
  visible_count: number;
  counts_by_class: Record<string, number>;
  inference_time_ms: number;
}> {
  const res = await fetch(`${API_BASE}/detect/frame`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      image_base64: base64Image,
      confidence_threshold: confidence,
      selected_classes: classes,
    }),
  });
  if (!res.ok) throw new Error("Frame inference failed");
  return res.json();
}

export async function getSignalRecommendation(
  req: SignalRecommendationRequest
): Promise<SignalRecommendationResponse> {
  const res = await fetch(`${API_BASE}/signals/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error("Signal calculation failed");
  return res.json();
}
