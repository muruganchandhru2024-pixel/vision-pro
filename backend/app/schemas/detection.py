from typing import Optional
from pydantic import BaseModel, Field

class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float

class DetectionResult(BaseModel):
    class_name: str
    confidence: float
    bbox: BoundingBox
    track_id: Optional[int] = None
    centroid_x: float
    centroid_y: float
    direction: Optional[str] = None

class ImageDetectionResponse(BaseModel):
    filename: str
    total_count: int
    counts_by_class: dict[str, int]
    detections: list[DetectionResult]
    annotated_image_url: str
    inference_time_ms: float
    model_version: str

class LiveFrameRequest(BaseModel):
    image_base64: str
    confidence_threshold: float = Field(0.35, ge=0.1, le=1.0)
    selected_classes: list[str] = Field(default=["car", "motorcycle", "bus", "truck", "bicycle"])

class LiveFrameResponse(BaseModel):
    annotated_image_base64: str
    visible_count: int
    counts_by_class: dict[str, int]
    inference_time_ms: float
    detections: list[DetectionResult]
