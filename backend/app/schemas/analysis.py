from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, Field

class CountingLine(BaseModel):
    p1: list[float] = Field(default=[0.0, 0.5])  # [x, y] normalized 0.0-1.0
    p2: list[float] = Field(default=[1.0, 0.5])

class AnalysisSessionCreate(BaseModel):
    confidence_threshold: float = Field(0.35, ge=0.1, le=1.0)
    vehicle_classes: list[str] = Field(default=["car", "motorcycle", "bus", "truck", "bicycle"])
    counting_line: Optional[CountingLine] = None
    roi: Optional[list[list[float]]] = None  # Polygon points [[x, y], ...]

class AnalysisStatusResponse(BaseModel):
    id: str
    status: str
    progress: float
    current_fps: float
    total_vehicle_count: int
    congestion_level: str
    error_message: Optional[str] = None

class AnalysisSessionResponse(BaseModel):
    id: str
    source_type: str
    filename: str
    status: str
    progress: float
    current_fps: float
    video_duration: float
    processing_duration: float
    model_version: str
    confidence_threshold: float
    total_vehicle_count: int
    congestion_level: str
    flow_rate_vpm: float
    peak_interval: str
    class_counts: dict[str, int]
    direction_counts: dict[str, int]
    counting_line: Optional[dict[str, Any]] = None
    roi: Optional[list[list[float]]] = None
    output_url: Optional[str] = None
    heatmap_url: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None
    error_message: Optional[str] = None

class MetricPoint(BaseModel):
    timestamp_sec: float
    visible_vehicle_count: int
    flow_rate: float
    occupancy_estimate: float
    congestion_level: str

class AnalysisMetricsResponse(BaseModel):
    session_id: str
    total_vehicles: int
    flow_rate_vpm: float
    congestion_level: str
    peak_interval: str
    class_counts: dict[str, int]
    direction_counts: dict[str, int]
    time_series: list[MetricPoint]
    traffic_dna: dict[str, float]
