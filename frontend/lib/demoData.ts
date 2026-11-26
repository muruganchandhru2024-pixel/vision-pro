import { AnalysisSession, AnalysisMetricsResponse, SignalRecommendationResponse } from "@/types";

export const DEMO_SESSION: AnalysisSession = {
  id: "demo-session-8874-skct",
  source_type: "sample",
  filename: "urban_arterial_junction_demo.mp4",
  status: "completed",
  progress: 100.0,
  current_fps: 28.4,
  video_duration: 120.0,
  processing_duration: 34.2,
  model_version: "yolov8n-synthetic-demo",
  confidence_threshold: 0.35,
  total_vehicle_count: 148,
  congestion_level: "Moderate",
  flow_rate_vpm: 74.0,
  peak_interval: "01:15 - 01:30",
  class_counts: {
    car: 92,
    motorcycle: 31,
    bus: 11,
    truck: 9,
    bicycle: 5
  },
  direction_counts: {
    Southbound: 82,
    Northbound: 66
  },
  counting_line: {
    p1: [0.0, 0.55],
    p2: [1.0, 0.55]
  },
  output_url: "/static/outputs/demo_annotated.mp4",
  heatmap_url: "/static/outputs/demo_heatmap.png",
  created_at: new Date(Date.now() - 3600000).toISOString(),
  completed_at: new Date(Date.now() - 3560000).toISOString()
};

export const DEMO_METRICS: AnalysisMetricsResponse = {
  session_id: "demo-session-8874-skct",
  total_vehicles: 148,
  flow_rate_vpm: 74.0,
  congestion_level: "Moderate",
  peak_interval: "01:15 - 01:30",
  class_counts: {
    car: 92,
    motorcycle: 31,
    bus: 11,
    truck: 9,
    bicycle: 5
  },
  direction_counts: {
    Southbound: 82,
    Northbound: 66
  },
  time_series: Array.from({ length: 24 }).map((_, i) => {
    const t = i * 5;
    const count = 6 + Math.round(Math.sin(i / 3) * 5) + (i > 14 && i < 19 ? 8 : 0);
    const occ = Math.min(95, Math.round(count * 5.2 + Math.random() * 4));
    const lvl = occ > 65 ? "High" : occ > 35 ? "Moderate" : "Low";
    return {
      timestamp_sec: t,
      visible_vehicle_count: count,
      flow_rate: Math.round(count * 6.5 * 10) / 10,
      occupancy_estimate: occ,
      congestion_level: lvl
    };
  }),
  traffic_dna: {
    commercial_share: 13.5,
    two_wheeler_share: 24.3,
    peak_intensity: 72.0,
    directional_symmetry: 89.2,
    flow_consistency: 81.4,
    congestion_pressure: 29.2
  }
};

export const DEMO_SIGNAL_RESPONSE: SignalRecommendationResponse = {
  phases: [
    {
      phase_id: 1,
      name: "Phase 1: North-South Green",
      directions_allowed: ["Northbound", "Southbound"],
      green_duration: 38,
      yellow_duration: 4,
      all_red_duration: 2,
      total_phase_duration: 44
    },
    {
      phase_id: 2,
      name: "Phase 2: East-West Green",
      directions_allowed: ["Eastbound", "Westbound"],
      green_duration: 24,
      yellow_duration: 4,
      all_red_duration: 2,
      total_phase_duration: 30
    }
  ],
  cycle_length_adaptive: 74,
  cycle_length_fixed: 72,
  recommended_durations: {
    north_south_green: 38,
    east_west_green: 24,
    yellow: 4,
    all_red: 2
  },
  estimated_wait_reduction_pct: 28.5,
  throughput_gain_pct: 18.5,
  explanation: "North-South approaches exhibit higher volume (45 vehicles vs 22 E-W). Allocated 38s green to N-S and 24s to E-W, preventing queue spillback while maintaining pedestrian clearance.",
  active_bottleneck: "North-South Corridor (High Demand Spillback)"
};
