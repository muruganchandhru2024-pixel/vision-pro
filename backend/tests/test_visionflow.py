import os
import pytest
from fastapi.testclient import TestClient
import numpy as np
import cv2

from datetime import datetime
from app.main import app
from app.core.database import SessionLocal, init_db
from app.vision.tracker import VehicleTracker
from app.vision.counter import VirtualLineCounter
from app.analytics.congestion import CongestionEstimator
from app.analytics.dna import TrafficDNAAnalyzer
from app.services.signal_service import SignalAdaptiveEngine
from app.schemas.signal import SignalRecommendationRequest
from app.reports.csv_generator import CSVReportGenerator
from app.reports.pdf_generator import PDFReportGenerator
from app.models.analysis import AnalysisSession

@pytest.fixture(scope="module")
def client():
    init_db()
    with TestClient(app) as c:
        yield c

def test_health_endpoint(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "VisionFlow AI"
    assert "device" in data
    assert data["mode"] == "real_ai"

def test_congestion_estimator():
    # Empty frame
    res_empty = CongestionEstimator.estimate([], 640, 480)
    assert res_empty["level"] == "Low"
    assert res_empty["composite_score"] == 0.0

    # Frame packed with 15 large vehicles
    dense_boxes = [[i * 40, 100, i * 40 + 80, 250] for i in range(12)]
    res_dense = CongestionEstimator.estimate(dense_boxes, 640, 480, nominal_capacity=10)
    assert res_dense["level"] in ["High", "Severe"]
    assert res_dense["visible_count"] == 12
    assert "explanation" in res_dense

def test_tracker_and_line_counter():
    tracker = VehicleTracker(distance_threshold=100.0)
    counter = VirtualLineCounter(line_p1=(0.0, 200.0), line_p2=(640.0, 200.0))

    # Frame 1: Vehicle appears above the line at (300, 180)
    det1 = [{
        "class_name": "car",
        "confidence": 0.90,
        "bbox": [280, 160, 320, 200],
        "centroid": (300.0, 180.0)
    }]
    tracks = tracker.update(det1)
    assert len(tracks) == 1
    t = tracks[0]
    assert counter.check_crossing(t, timestamp_sec=0.1) is None
    assert counter.total_crossed == 0

    # Frame 2: Vehicle moves south, crossing the line at (300, 220)
    det2 = [{
        "class_name": "car",
        "confidence": 0.92,
        "bbox": [280, 200, 320, 240],
        "centroid": (300.0, 220.0)
    }]
    tracks2 = tracker.update(det2)
    assert len(tracks2) == 1
    crossing = counter.check_crossing(tracks2[0], timestamp_sec=0.2)
    assert crossing is not None
    assert crossing["vehicle_class"] == "car"
    assert counter.total_crossed == 1

    # Frame 3: Vehicle continues south; check no double count
    det3 = [{
        "class_name": "car",
        "confidence": 0.91,
        "bbox": [280, 240, 320, 280],
        "centroid": (300.0, 260.0)
    }]
    tracks3 = tracker.update(det3)
    crossing_again = counter.check_crossing(tracks3[0], timestamp_sec=0.3)
    assert crossing_again is None
    assert counter.total_crossed == 1

def test_signal_adaptive_algorithm():
    req = SignalRecommendationRequest(
        north_demand=45,
        south_demand=50,
        east_demand=12,
        west_demand=15,
        min_green=15,
        max_green=60
    )
    resp = SignalAdaptiveEngine.calculate_timings(req)
    assert resp.recommended_durations["north_south_green"] > resp.recommended_durations["east_west_green"]
    assert resp.estimated_wait_reduction_pct > 0
    assert "North-South Corridor" in resp.active_bottleneck

def test_image_detection_endpoint(client, tmp_path):
    # Create test image with simulated car box
    test_img = np.full((300, 400, 3), (40, 40, 40), dtype=np.uint8)
    cv2.rectangle(test_img, (100, 100), (250, 200), (200, 100, 50), -1)
    img_path = tmp_path / "test_car.jpg"
    cv2.imwrite(str(img_path), test_img)

    with open(str(img_path), "rb") as f:
        response = client.post(
            "/api/detect/image",
            files={"file": ("test_car.jpg", f, "image/jpeg")},
            data={"confidence_threshold": 0.1}
        )
    assert response.status_code == 200
    data = response.json()
    assert "total_count" in data
    assert "annotated_image_url" in data
    assert data["model_version"] == "yolov8n.pt"

def test_report_generation(tmp_path):
    session = AnalysisSession(
        id="test-session-uuid-1234",
        filename="highway_test.mp4",
        created_at=datetime.utcnow(),
        total_vehicle_count=42,
        congestion_level="Moderate",
        flow_rate_vpm=18.5,
        peak_interval="00:15 - 00:30",
        model_version="yolov8n",
        confidence_threshold=0.35,
        class_counts_json='{"car": 30, "truck": 5, "bus": 3, "motorcycle": 4}',
        direction_counts_json='{"Northbound": 22, "Southbound": 20}'
    )

    # Test CSV Generator
    csv_out = CSVReportGenerator.generate(session, events=[], metrics=[])
    assert "VISIONFLOW AI" in csv_out
    assert "test-session-uuid-1234" in csv_out
    assert "Moderate" in csv_out

    # Test PDF Generator
    pdf_path = str(tmp_path / "test_report.pdf")
    PDFReportGenerator.generate(session, pdf_path)
    assert os.path.exists(pdf_path)
    assert os.path.getsize(pdf_path) > 1000
