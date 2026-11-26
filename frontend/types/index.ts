export interface AnalysisSession {
  id: string;
  source_type: "video" | "image" | "webcam" | "sample";
  filename: string;
  status: "pending" | "processing" | "completed" | "failed" | "cancelled";
  progress: number;
  current_fps: number;
  video_duration: number;
  processing_duration: number;
  model_version: string;
  confidence_threshold: number;
  total_vehicle_count: number;
  congestion_level: "Low" | "Moderate" | "High" | "Severe";
  flow_rate_vpm: number;
  peak_interval: string;
  class_counts: Record<string, number>;
  direction_counts: Record<string, number>;
  counting_line?: {
    p1: [number, number];
    p2: [number, number];
  };
  roi?: [number, number][];
  output_url?: string;
  heatmap_url?: string;
  created_at: string;
  completed_at?: string;
  error_message?: string;
}

export interface MetricPoint {
  timestamp_sec: number;
  visible_vehicle_count: number;
  flow_rate: number;
  occupancy_estimate: number;
  congestion_level: string;
}

export interface TrafficDNA {
  commercial_share: number;
  two_wheeler_share: number;
  peak_intensity: number;
  directional_symmetry: number;
  flow_consistency: number;
  congestion_pressure: number;
}

export interface AnalysisMetricsResponse {
  session_id: string;
  total_vehicles: number;
  flow_rate_vpm: number;
  congestion_level: string;
  peak_interval: string;
  class_counts: Record<string, number>;
  direction_counts: Record<string, number>;
  time_series: MetricPoint[];
  traffic_dna: TrafficDNA;
}

export interface SignalRecommendationRequest {
  north_demand: number;
  south_demand: number;
  east_demand: number;
  west_demand: number;
  min_green?: number;
  max_green?: number;
  yellow_duration?: number;
  all_red_duration?: number;
}

export interface SignalPhaseInfo {
  phase_id: number;
  name: string;
  directions_allowed: string[];
  green_duration: number;
  yellow_duration: number;
  all_red_duration: number;
  total_phase_duration: number;
}

export interface SignalRecommendationResponse {
  phases: SignalPhaseInfo[];
  cycle_length_adaptive: number;
  cycle_length_fixed: number;
  recommended_durations: {
    north_south_green: number;
    east_west_green: number;
    yellow: number;
    all_red: number;
  };
  estimated_wait_reduction_pct: number;
  throughput_gain_pct: number;
  explanation: string;
  active_bottleneck: string;
}

export interface DetectionResult {
  class_name: string;
  confidence: number;
  bbox: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  };
  track_id?: number;
  centroid_x: number;
  centroid_y: number;
  direction?: string;
}

export interface ImageDetectionResponse {
  filename: string;
  total_count: number;
  counts_by_class: Record<string, number>;
  detections: DetectionResult[];
  annotated_image_url: string;
  inference_time_ms: number;
  model_version: string;
}
