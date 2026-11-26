import base64
import json
import logging
import cv2
import numpy as np
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.vision.detector import YOLOVehicleDetector
from app.vision.annotator import FrameAnnotator
from app.vision.tracker import Track

logger = logging.getLogger(__name__)

router = APIRouter(tags=["monitoring"])

@router.get("/monitoring/sources")
def get_monitoring_sources():
    return {
        "sources": [
            {
                "id": "webcam",
                "name": "Local Device Camera (Browser MediaDevices)",
                "type": "browser_webcam",
                "description": "Secure client-side camera access with explicit user permission",
                "status": "ready"
            },
            {
                "id": "sample_highway",
                "name": "Highway Corridor Feed (Bundled Simulation)",
                "type": "sample_stream",
                "description": "Standardized multi-lane traffic dataset stream",
                "status": "active"
            },
            {
                "id": "rtsp_demo",
                "name": "Configured Urban Intersection Feed",
                "type": "network_feed",
                "description": "Enterprise-configured CCTV endpoint (SSRF-protected)",
                "status": "authorized"
            }
        ]
    }

@router.websocket("/ws/monitoring")
async def websocket_monitoring_endpoint(websocket: WebSocket):
    await websocket.accept()
    detector = YOLOVehicleDetector.get_instance()
    logger.info("WebSocket client connected to /ws/monitoring")

    try:
        while True:
            data = await websocket.receive_text()
            payload = json.loads(data)
            
            b64_data = payload.get("image_base64", "")
            confidence = float(payload.get("confidence", 0.35))
            selected_classes = payload.get("classes", ["car", "motorcycle", "bus", "truck", "bicycle"])

            if "," in b64_data:
                b64_data = b64_data.split(",", 1)[1]

            img_bytes = base64.b64decode(b64_data)
            nparr = np.frombuffer(img_bytes, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

            if frame is None:
                await websocket.send_text(json.dumps({"error": "Failed to decode frame"}))
                continue

            detections, inf_ms = detector.detect(
                frame=frame,
                confidence_threshold=confidence,
                selected_classes=selected_classes
            )

            tracks = [Track(track_id=i+1, detection=d) for i, d in enumerate(detections)]
            annotated = FrameAnnotator.annotate(
                frame=frame,
                active_tracks=tracks,
                total_crossed=len(tracks),
                current_fps=round(1000.0 / max(1.0, inf_ms), 1),
                congestion_level="Low" if len(tracks) < 5 else ("Moderate" if len(tracks) < 10 else "High")
            )

            _, buf = cv2.imencode(".jpg", annotated, [cv2.IMWRITE_JPEG_QUALITY, 75])
            out_b64 = f"data:image/jpeg;base64,{base64.b64encode(buf).decode('utf-8')}"

            response = {
                "annotated_frame": out_b64,
                "visible_count": len(detections),
                "fps": round(1000.0 / max(1.0, inf_ms), 1),
                "inference_time_ms": round(inf_ms, 1),
                "congestion_level": "Low" if len(tracks) < 5 else ("Moderate" if len(tracks) < 10 else "High")
            }
            await websocket.send_text(json.dumps(response))

    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected from /ws/monitoring")
    except Exception as e:
        logger.error(f"WebSocket monitoring error: {e}")
        try:
            await websocket.close()
        except Exception:
            pass
