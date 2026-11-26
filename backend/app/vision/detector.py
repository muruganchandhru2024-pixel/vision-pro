import logging
import time
from typing import Optional
import numpy as np
import torch
from ultralytics import YOLO
from app.core.config import settings

logger = logging.getLogger(__name__)

class YOLOVehicleDetector:
    _instance: Optional["YOLOVehicleDetector"] = None

    def __init__(self, model_name: str = settings.YOLO_MODEL_NAME):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        logger.info(f"Initializing YOLO model: {model_name} on device: {self.device}")
        self.model = YOLO(model_name)
        self.model_version = model_name
        # COCO class mapping for vehicles: 1: bicycle, 2: car, 3: motorcycle, 5: bus, 7: truck
        self.target_class_ids = list(settings.COCO_VEHICLE_CLASSES.keys())
        self.class_name_map = settings.COCO_VEHICLE_CLASSES

    @classmethod
    def get_instance(cls, model_name: str = settings.YOLO_MODEL_NAME) -> "YOLOVehicleDetector":
        if cls._instance is None:
            cls._instance = YOLOVehicleDetector(model_name)
        return cls._instance

    def detect(
        self,
        frame: np.ndarray,
        confidence_threshold: float = settings.DEFAULT_CONFIDENCE_THRESHOLD,
        selected_classes: Optional[list[str]] = None
    ) -> tuple[list[dict], float]:
        """
        Runs YOLO inference on a single frame.
        Returns:
            list of dicts: [
                {
                    "class_name": str,
                    "class_id": int,
                    "confidence": float,
                    "bbox": [x1, y1, x2, y2],
                    "centroid": (cx, cy)
                }
            ],
            inference_time_ms: float
        """
        start_time = time.perf_counter()
        
        # Run inference
        results = self.model.predict(
            source=frame,
            conf=confidence_threshold,
            classes=self.target_class_ids,
            device=self.device,
            verbose=False
        )

        inference_time_ms = (time.perf_counter() - start_time) * 1000.0
        detections = []

        if not results or len(results) == 0:
            return detections, inference_time_ms

        result = results[0]
        boxes = result.boxes

        if boxes is None or len(boxes) == 0:
            return detections, inference_time_ms

        for box in boxes:
            cls_id = int(box.cls[0].item())
            conf = float(box.conf[0].item())
            class_name = self.class_name_map.get(cls_id, result.names.get(cls_id, "vehicle"))

            if selected_classes and class_name.lower() not in [c.lower() for c in selected_classes]:
                continue

            xyxy = box.xyxy[0].cpu().numpy()
            x1, y1, x2, y2 = [float(coord) for coord in xyxy]
            cx = (x1 + x2) / 2.0
            cy = (y1 + y2) / 2.0

            detections.append({
                "class_name": class_name,
                "class_id": cls_id,
                "confidence": round(conf, 3),
                "bbox": [x1, y1, x2, y2],
                "centroid": (cx, cy)
            })

        return detections, inference_time_ms
