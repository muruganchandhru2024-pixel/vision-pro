import base64
import os
import time
import uuid
from pathlib import Path
from typing import Optional
import cv2
import numpy as np
from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from app.core.config import settings, OUTPUT_DIR, UPLOAD_DIR
from app.vision.detector import YOLOVehicleDetector
from app.vision.annotator import FrameAnnotator
from app.vision.tracker import Track
from app.schemas.detection import (
    ImageDetectionResponse,
    DetectionResult,
    BoundingBox,
    LiveFrameRequest,
    LiveFrameResponse
)

router = APIRouter(prefix="/detect", tags=["detection"])

@router.post("/image", response_model=ImageDetectionResponse)
async def detect_image(
    file: UploadFile = File(...),
    confidence_threshold: float = Form(0.35),
    vehicle_classes: str = Form("car,motorcycle,bus,truck,bicycle")
):
    ext = Path(file.filename).suffix.lower()
    if ext not in [".jpg", ".jpeg", ".png", ".webp", ".bmp"]:
        raise HTTPException(status_code=400, detail=f"Unsupported image format: {ext}")

    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if frame is None:
        raise HTTPException(status_code=400, detail="Invalid or corrupt image file")

    selected = [c.strip().lower() for c in vehicle_classes.split(",") if c.strip()]
    detector = YOLOVehicleDetector.get_instance()

    detections, inf_ms = detector.detect(
        frame=frame,
        confidence_threshold=confidence_threshold,
        selected_classes=selected
    )

    # Convert detections to Track objects for annotation styling
    tracks = []
    class_counts: dict[str, int] = {}
    formatted_detections = []

    for idx, d in enumerate(detections, start=1):
        tr = Track(track_id=idx, detection=d)
        tracks.append(tr)
        cls = d["class_name"]
        class_counts[cls] = class_counts.get(cls, 0) + 1

        formatted_detections.append(
            DetectionResult(
                class_name=cls,
                confidence=d["confidence"],
                bbox=BoundingBox(
                    x1=d["bbox"][0],
                    y1=d["bbox"][1],
                    x2=d["bbox"][2],
                    y2=d["bbox"][3]
                ),
                track_id=idx,
                centroid_x=d["centroid"][0],
                centroid_y=d["centroid"][1],
                direction=None
            )
        )

    # Annotate frame
    annotated = FrameAnnotator.annotate(
        frame=frame,
        active_tracks=tracks,
        total_crossed=len(tracks),
        current_fps=round(1000.0 / max(1.0, inf_ms), 1),
        congestion_level="Low" if len(tracks) < 6 else ("Moderate" if len(tracks) < 12 else "High")
    )

    # Save output
    img_id = str(uuid.uuid4())
    out_filename = f"detected_{img_id}.jpg"
    out_path = str(OUTPUT_DIR / out_filename)
    cv2.imwrite(out_path, annotated)

    return ImageDetectionResponse(
        filename=file.filename,
        total_count=len(formatted_detections),
        counts_by_class=class_counts,
        detections=formatted_detections,
        annotated_image_url=f"/api/detect/output/{out_filename}",
        inference_time_ms=round(inf_ms, 1),
        model_version=detector.model_version
    )

@router.get("/output/{filename}")
def get_detected_image_output(filename: str):
    file_path = OUTPUT_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Annotated image not found")
    from fastapi.responses import FileResponse
    return FileResponse(path=str(file_path), media_type="image/jpeg")

@router.post("/frame", response_model=LiveFrameResponse)
def detect_live_frame(req: LiveFrameRequest):
    """
    Inference endpoint for live webcam monitoring.
    Accepts base64 image frame, executes YOLO, returns annotated base64 and metrics.
    """
    try:
        # Strip header if present
        b64_data = req.image_base64
        if "," in b64_data:
            b64_data = b64_data.split(",", 1)[1]

        img_bytes = base64.b64decode(b64_data)
        nparr = np.frombuffer(img_bytes, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if frame is None:
            raise ValueError("Could not decode frame")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid base64 image data: {e}")

    detector = YOLOVehicleDetector.get_instance()
    detections, inf_ms = detector.detect(
        frame=frame,
        confidence_threshold=req.confidence_threshold,
        selected_classes=req.selected_classes
    )

    class_counts: dict[str, int] = {}
    tracks = []
    formatted = []
    for idx, d in enumerate(detections, start=1):
        tr = Track(track_id=idx, detection=d)
        tracks.append(tr)
        cls = d["class_name"]
        class_counts[cls] = class_counts.get(cls, 0) + 1
        formatted.append(
            DetectionResult(
                class_name=cls,
                confidence=d["confidence"],
                bbox=BoundingBox(
                    x1=d["bbox"][0],
                    y1=d["bbox"][1],
                    x2=d["bbox"][2],
                    y2=d["bbox"][3]
                ),
                track_id=idx,
                centroid_x=d["centroid"][0],
                centroid_y=d["centroid"][1]
            )
        )

    # Annotate frame
    annotated = FrameAnnotator.annotate(
        frame=frame,
        active_tracks=tracks,
        total_crossed=len(tracks),
        current_fps=round(1000.0 / max(1.0, inf_ms), 1),
        congestion_level="Low" if len(tracks) < 5 else ("Moderate" if len(tracks) < 10 else "High")
    )

    # Encode back to JPEG base64
    _, buffer = cv2.imencode(".jpg", annotated, [cv2.IMWRITE_JPEG_QUALITY, 80])
    encoded = base64.b64encode(buffer).decode("utf-8")
    annotated_uri = f"data:image/jpeg;base64,{encoded}"

    return LiveFrameResponse(
        annotated_image_base64=annotated_uri,
        visible_count=len(formatted),
        counts_by_class=class_counts,
        inference_time_ms=round(inf_ms, 1),
        detections=formatted
    )
