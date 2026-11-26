import logging
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings, OUTPUT_DIR, SAMPLES_DIR
from app.core.database import init_db
from app.vision.detector import YOLOVehicleDetector
from app.api.routes_analyses import router as analyses_router
from app.api.routes_detection import router as detection_router
from app.api.routes_signals import router as signals_router
from app.api.routes_reports import router as reports_router
from app.api.routes_monitoring import router as monitoring_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("visionflow")

def ensure_sample_traffic_video():
    sample_file = SAMPLES_DIR / "sample_traffic.mp4"
    if sample_file.exists() and sample_file.stat().st_size > 1000:
        return

    logger.info("Generating bundled traffic demonstration video...")
    import cv2
    import numpy as np

    w, h = 640, 360
    fps = 20.0
    num_frames = 100  # 5-second sample
    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    out = cv2.VideoWriter(str(sample_file), fourcc, fps, (w, h))

    # Procedural generation of a 4-lane highway with moving vehicle shapes
    for f in range(num_frames):
        frame = np.full((h, w, 3), (35, 38, 42), dtype=np.uint8)  # Asphalt
        
        # Lane markings (dashed)
        lane_y1 = int(h * 0.35)
        lane_y2 = int(h * 0.50)
        lane_y3 = int(h * 0.65)
        for x in range(0, w, 40):
            if (x // 40) % 2 == 0:
                cv2.line(frame, (x, lane_y1), (x + 20, lane_y1), (200, 200, 200), 2)
                cv2.line(frame, (x, lane_y2), (x + 20, lane_y2), (220, 220, 220), 2)
                cv2.line(frame, (x, lane_y3), (x + 20, lane_y3), (200, 200, 200), 2)

        # Vehicle 1: Car moving left-to-right (Lane 2)
        v1_x = int((f * 7) % (w + 120)) - 60
        v1_y = int(h * 0.42)
        cv2.rectangle(frame, (v1_x, v1_y), (v1_x + 60, v1_y + 28), (40, 120, 220), -1)  # Car body
        cv2.rectangle(frame, (v1_x + 12, v1_y + 4), (v1_x + 45, v1_y + 24), (80, 160, 240), -1)  # Roof
        # Wheels
        cv2.circle(frame, (v1_x + 12, v1_y + 28), 5, (10, 10, 10), -1)
        cv2.circle(frame, (v1_x + 48, v1_y + 28), 5, (10, 10, 10), -1)

        # Vehicle 2: Truck moving left-to-right (Lane 3)
        v2_x = int((f * 5 + 180) % (w + 160)) - 80
        v2_y = int(h * 0.55)
        cv2.rectangle(frame, (v2_x, v2_y), (v2_x + 90, v2_y + 34), (180, 60, 40), -1)  # Truck body
        cv2.rectangle(frame, (v2_x + 65, v2_y), (v2_x + 90, v2_y + 34), (220, 80, 50), -1)  # Cab
        cv2.circle(frame, (v2_x + 15, v2_y + 34), 6, (10, 10, 10), -1)
        cv2.circle(frame, (v2_x + 35, v2_y + 34), 6, (10, 10, 10), -1)
        cv2.circle(frame, (v2_x + 75, v2_y + 34), 6, (10, 10, 10), -1)

        # Vehicle 3: Motorcycle moving left-to-right (Lane 1)
        v3_x = int((f * 9 + 300) % (w + 80)) - 40
        v3_y = int(h * 0.28)
        cv2.rectangle(frame, (v3_x, v3_y + 6), (v3_x + 30, v3_y + 18), (200, 180, 30), -1)
        cv2.circle(frame, (v3_x + 6, v3_y + 18), 4, (10, 10, 10), -1)
        cv2.circle(frame, (v3_x + 24, v3_y + 18), 4, (10, 10, 10), -1)

        out.write(frame)

    out.release()
    logger.info(f"Bundled sample traffic video generated at: {sample_file}")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Initializing VisionFlow AI database...")
    init_db()
    logger.info("Pre-warming YOLO vehicle detector...")
    try:
        YOLOVehicleDetector.get_instance()
    except Exception as e:
        logger.error(f"Could not load YOLO model: {e}")
    ensure_sample_traffic_video()
    yield
    # Shutdown
    logger.info("VisionFlow AI shutting down...")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="VisionFlow AI — Intelligent Traffic Monitoring and Analytics Platform API",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount outputs
app.mount("/static/outputs", StaticFiles(directory=str(OUTPUT_DIR)), name="outputs")

# Include Routers
app.include_router(analyses_router, prefix=settings.API_V1_PREFIX)
app.include_router(detection_router, prefix=settings.API_V1_PREFIX)
app.include_router(signals_router, prefix=settings.API_V1_PREFIX)
app.include_router(reports_router, prefix=settings.API_V1_PREFIX)
app.include_router(monitoring_router, prefix=settings.API_V1_PREFIX)

@app.get("/api/health", tags=["system"])
def health_check():
    detector = YOLOVehicleDetector.get_instance()
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "device": detector.device,
        "model_version": detector.model_version,
        "database": "sqlite_connected" if "sqlite" in settings.DATABASE_URL else "postgresql_connected",
        "mode": "real_ai"
    }
