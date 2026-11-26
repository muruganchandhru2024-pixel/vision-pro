import json
import logging
import threading
import time
from datetime import datetime
from pathlib import Path
import cv2
import numpy as np
from sqlalchemy.orm import Session

from app.core.config import settings, OUTPUT_DIR
from app.core.database import SessionLocal
from app.models.analysis import AnalysisSession
from app.models.vehicle_event import VehicleEvent
from app.models.traffic_metric import TrafficMetric
from app.vision.detector import YOLOVehicleDetector
from app.vision.tracker import VehicleTracker
from app.vision.counter import VirtualLineCounter
from app.vision.annotator import FrameAnnotator
from app.vision.heatmap import TrafficHeatmapGenerator
from app.analytics.congestion import CongestionEstimator
from app.analytics.flow_rate import TrafficFlowAnalyzer

logger = logging.getLogger(__name__)

# Active cancellation tokens by session_id
_cancellation_events: dict[str, threading.Event] = {}

def cancel_video_processing(session_id: str) -> bool:
    if session_id in _cancellation_events:
        _cancellation_events[session_id].set()
        return True
    return False

def process_video_task(
    session_id: str,
    video_path: str,
    confidence_threshold: float,
    selected_classes: list[str],
    counting_line_coords: tuple[tuple[float, float], tuple[float, float]],
    roi_polygon: list[tuple[float, float]] = None
):
    """
    Background worker thread executing real computer vision pipeline:
    OpenCV -> YOLO -> Centroid/IoU Tracking -> Line Counter -> Analytics -> Video & Heatmap Writer
    """
    cancel_event = threading.Event()
    _cancellation_events[session_id] = cancel_event

    db: Session = SessionLocal()
    session = db.query(AnalysisSession).filter(AnalysisSession.id == session_id).first()
    if not session:
        logger.error(f"Session {session_id} not found in database")
        db.close()
        return

    try:
        session.status = "processing"
        session.progress = 0.0
        db.commit()

        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise ValueError(f"Could not open video file: {video_path}")

        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        duration_sec = total_frames / fps if fps > 0 else 0.0
        session.video_duration = round(duration_sec, 2)
        db.commit()

        # Output video file setup
        output_filename = f"{session_id}_annotated.mp4"
        output_filepath = str(OUTPUT_DIR / output_filename)
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out_writer = cv2.VideoWriter(output_filepath, fourcc, fps, (width, height))

        # Setup AI and CV components
        detector = YOLOVehicleDetector.get_instance()
        tracker = VehicleTracker(max_age=15, iou_threshold=0.3, distance_threshold=70.0)

        # Counting line in normalized coords converted to absolute
        p1 = (counting_line_coords[0][0] * width, counting_line_coords[0][1] * height)
        p2 = (counting_line_coords[1][0] * width, counting_line_coords[1][1] * height)
        counter = VirtualLineCounter(p1, p2, dir1_name="Southbound", dir2_name="Northbound")

        heatmap_gen = TrafficHeatmapGenerator(width, height)

        frame_idx = 0
        processed_count = 0
        start_time = time.perf_counter()
        last_metric_time = -1.0
        first_frame = None

        all_time_series_metrics = []
        recorded_vehicle_events = []
        peak_visible_count = 0

        # Process frames
        while cap.isOpened():
            if cancel_event.is_set():
                logger.info(f"Analysis {session_id} cancelled by user")
                session.status = "cancelled"
                session.error_message = "Analysis cancelled by user"
                db.commit()
                break

            ret, frame = cap.read()
            if not ret:
                break

            if first_frame is None:
                first_frame = frame.copy()

            timestamp_sec = frame_idx / fps

            # 1. Run YOLO detection
            detections, inf_ms = detector.detect(
                frame=frame,
                confidence_threshold=confidence_threshold,
                selected_classes=selected_classes
            )

            # 2. Update tracker
            active_tracks = tracker.update(detections)

            # 3. Add active points to heatmap
            heatmap_gen.add_points_from_tracks(active_tracks)

            # 4. Check virtual line crossings
            for track in active_tracks:
                crossing = counter.check_crossing(track, timestamp_sec)
                if crossing:
                    event = VehicleEvent(
                        session_id=session_id,
                        track_id=crossing["track_id"],
                        vehicle_class=crossing["vehicle_class"],
                        confidence=crossing["confidence"],
                        timestamp_sec=crossing["timestamp_sec"],
                        direction=crossing["direction"],
                        crossing_event=True,
                        bbox_json=json.dumps(crossing["bbox"]),
                        centroid_x=crossing["centroid"][0],
                        centroid_y=crossing["centroid"][1]
                    )
                    db.add(event)
                    recorded_vehicle_events.append(crossing)

            # 5. Congestion analysis
            bboxes = [t.bbox for t in active_tracks]
            congestion_data = CongestionEstimator.estimate(
                bboxes=bboxes,
                frame_width=width,
                frame_height=height,
                roi_polygon=roi_polygon,
                nominal_capacity=12
            )
            congestion_level = congestion_data["level"]
            occupancy_pct = congestion_data["occupancy_ratio"]

            # Calculate current FPS
            elapsed = time.perf_counter() - start_time
            current_fps = round((processed_count + 1) / max(0.01, elapsed), 1)

            # 6. Annotate frame
            annotated_frame = FrameAnnotator.annotate(
                frame=frame,
                active_tracks=active_tracks,
                total_crossed=counter.total_crossed,
                current_fps=current_fps,
                congestion_level=congestion_level,
                counting_line=counting_line_coords,
                roi_polygon=roi_polygon
            )

            # Write to output video
            out_writer.write(annotated_frame)

            # 7. Record periodic telemetry metrics (every ~0.5s)
            if timestamp_sec - last_metric_time >= 0.5:
                last_metric_time = timestamp_sec
                visible_count = len(active_tracks)
                if visible_count > peak_visible_count:
                    peak_visible_count = visible_count

                metric = TrafficMetric(
                    session_id=session_id,
                    timestamp_sec=round(timestamp_sec, 2),
                    frame_idx=frame_idx,
                    visible_vehicle_count=visible_count,
                    flow_rate=TrafficFlowAnalyzer.calculate_flow_rate_vpm(counter.total_crossed, timestamp_sec),
                    occupancy_estimate=occupancy_pct,
                    congestion_level=congestion_level
                )
                db.add(metric)
                all_time_series_metrics.append({
                    "timestamp_sec": timestamp_sec,
                    "visible_vehicle_count": visible_count,
                    "congestion_level": congestion_level
                })

            frame_idx += 1
            processed_count += 1

            # Update progress periodically
            if frame_idx % 15 == 0 and total_frames > 0:
                progress = round((frame_idx / total_frames) * 100.0, 1)
                session.progress = progress
                session.current_fps = current_fps
                session.total_vehicle_count = counter.total_crossed
                session.congestion_level = congestion_level
                db.commit()

        # Cleanup video captures
        cap.release()
        out_writer.release()

        if not cancel_event.is_set():
            # Generate and save Heatmap image
            heatmap_filename = f"{session_id}_heatmap.png"
            heatmap_filepath = str(OUTPUT_DIR / heatmap_filename)
            heatmap_img = heatmap_gen.generate(background_frame=first_frame, blur_ksize=51, alpha=0.55)
            cv2.imwrite(heatmap_filepath, heatmap_img)

            # Overall calculations
            total_duration_sec = duration_sec if duration_sec > 0 else (processed_count / fps)
            flow_rate_vpm = TrafficFlowAnalyzer.calculate_flow_rate_vpm(counter.total_crossed, total_duration_sec)
            peak_interval = TrafficFlowAnalyzer.find_peak_interval(all_time_series_metrics, bucket_seconds=10)

            # Overall dominant congestion
            if all_time_series_metrics:
                levels = [m["congestion_level"] for m in all_time_series_metrics]
                dominant_congestion = max(set(levels), key=levels.count)
            else:
                dominant_congestion = "Low"

            # Finalize session in DB
            session.status = "completed"
            session.progress = 100.0
            session.current_fps = current_fps
            session.processing_duration = round(time.perf_counter() - start_time, 2)
            session.total_vehicle_count = counter.total_crossed
            session.congestion_level = dominant_congestion
            session.flow_rate_vpm = flow_rate_vpm
            session.peak_interval = peak_interval
            session.class_counts_json = json.dumps(counter.class_counts)
            session.direction_counts_json = json.dumps(counter.direction_counts)
            session.output_path = output_filepath
            session.heatmap_path = heatmap_filepath
            session.completed_at = datetime.utcnow()
            db.commit()
            logger.info(f"Analysis {session_id} successfully completed!")

    except Exception as e:
        logger.exception(f"Error processing video session {session_id}: {e}")
        session.status = "failed"
        session.error_message = str(e)
        db.commit()
    finally:
        _cancellation_events.pop(session_id, None)
        db.close()
