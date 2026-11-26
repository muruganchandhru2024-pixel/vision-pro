import os
from pathlib import Path
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = BASE_DIR / "data"
UPLOAD_DIR = DATA_DIR / "uploads"
OUTPUT_DIR = DATA_DIR / "outputs"
REPORTS_DIR = DATA_DIR / "reports"
MODELS_DIR = DATA_DIR / "models"
SAMPLES_DIR = DATA_DIR / "samples"

for d in [DATA_DIR, UPLOAD_DIR, OUTPUT_DIR, REPORTS_DIR, MODELS_DIR, SAMPLES_DIR]:
    d.mkdir(parents=True, exist_ok=True)

class Settings(BaseSettings):
    PROJECT_NAME: str = "VisionFlow AI"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api"
    
    DATABASE_URL: str = f"sqlite:///{DATA_DIR / 'visionflow.db'}"
    
    YOLO_MODEL_NAME: str = "yolov8n.pt"
    
    # Vehicle classes to track in COCO: 1: bicycle, 2: car, 3: motorcycle, 5: bus, 7: truck
    COCO_VEHICLE_CLASSES: dict[int, str] = {
        1: "bicycle",
        2: "car",
        3: "motorcycle",
        5: "bus",
        7: "truck"
    }
    
    DEFAULT_CONFIDENCE_THRESHOLD: float = 0.35
    DEFAULT_IOU_THRESHOLD: float = 0.45
    
    MAX_UPLOAD_SIZE_BYTES: int = 150 * 1024 * 1024  # 150 MB
    MAX_VIDEO_DURATION_SECONDS: int = 300  # 5 minutes
    
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "*"
    ]

settings = Settings()
