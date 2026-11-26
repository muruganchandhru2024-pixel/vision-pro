import json
import os
import shutil
import uuid
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks, Query
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.config import settings, UPLOAD_DIR, OUTPUT_DIR, SAMPLES_DIR
from app.core.database import get_db
from app.models.analysis import AnalysisSession
from app.models.traffic_metric import TrafficMetric
from app.models.vehicle_event import VehicleEvent
from app.schemas.analysis import (
    AnalysisSessionResponse,
    AnalysisStatusResponse,
    AnalysisMetricsResponse,
    MetricPoint
)
from app.workers.video_worker import process_video_task, cancel_video_processing
from app.analytics.dna import TrafficDNAAnalyzer

router = APIRouter(prefix="/analyses", tags=["analyses"])

@router.post("", response_model=AnalysisSessionResponse)
async def create_analysis(
    background_tasks: BackgroundTasks,
    file: Optional[UploadFile] = File(None),
    use_sample: bool = Form(False),
    sample_name: Optional[str] = Form("sample_traffic.mp4"),
    confidence_threshold: float = Form(0.35),
    vehicle_classes: str = Form("car,motorcycle,bus,truck,bicycle"),
    counting_line_p1_x: float = Form(0.0),
    counting_line_p1_y: float = Form(0.55),
    counting_line_p2_x: float = Form(1.0),
    counting_line_p2_y: float = Form(0.55),
    db: Session = Depends(get_db)
):
    session_id = str(uuid.uuid4())
    selected_classes = [c.strip().lower() for c in vehicle_classes.split(",") if c.strip()]
    
    # Virtual line configuration
    line_coords = ((counting_line_p1_x, counting_line_p1_y), (counting_line_p2_x, counting_line_p2_y))
    line_json = json.dumps({"p1": [counting_line_p1_x, counting_line_p1_y], "p2": [counting_line_p2_x, counting_line_p2_y]})

    if use_sample:
        sample_path = SAMPLES_DIR / (sample_name or "sample_traffic.mp4")
        if not sample_path.exists():
            raise HTTPException(status_code=404, detail="Sample traffic file not found on server")
        input_path = str(sample_path)
        filename = sample_name or "sample_traffic.mp4"
        source_type = "sample"
    else:
        if not file:
            raise HTTPException(status_code=400, detail="Either upload a video file or set use_sample=true")
        
        # Validate extension
        ext = Path(file.filename).suffix.lower()
        if ext not in [".mp4", ".avi", ".mov", ".mkv"]:
            raise HTTPException(status_code=400, detail=f"Unsupported video format: {ext}. Allowed: .mp4, .avi, .mov, .mkv")

        filename = f"{session_id}_{file.filename}"
        input_path = str(UPLOAD_DIR / filename)
        
        with open(input_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        source_type = "video"

    # Create database entry
    new_session = AnalysisSession(
        id=session_id,
        source_type=source_type,
        filename=file.filename if file else filename,
        original_path=input_path,
        status="pending",
        progress=0.0,
        model_version=settings.YOLO_MODEL_NAME,
        confidence_threshold=confidence_threshold,
        counting_line_json=line_json,
    )
    db.add(new_session)
    db.commit()
    db.refresh(new_session)

    # Dispatch background worker
    background_tasks.add_task(
        process_video_task,
        session_id=session_id,
        video_path=input_path,
        confidence_threshold=confidence_threshold,
        selected_classes=selected_classes,
        counting_line_coords=line_coords
    )

    return AnalysisSessionResponse(
        id=new_session.id,
        source_type=new_session.source_type,
        filename=new_session.filename,
        status=new_session.status,
        progress=new_session.progress,
        current_fps=new_session.current_fps,
        video_duration=new_session.video_duration,
        processing_duration=new_session.processing_duration,
        model_version=new_session.model_version,
        confidence_threshold=new_session.confidence_threshold,
        total_vehicle_count=new_session.total_vehicle_count,
        congestion_level=new_session.congestion_level,
        flow_rate_vpm=new_session.flow_rate_vpm,
        peak_interval=new_session.peak_interval,
        class_counts=json.loads(new_session.class_counts_json or "{}"),
        direction_counts=json.loads(new_session.direction_counts_json or "{}"),
        counting_line=json.loads(new_session.counting_line_json or "{}"),
        output_url=f"/api/analyses/{new_session.id}/output" if new_session.output_path else None,
        heatmap_url=f"/api/analyses/{new_session.id}/heatmap" if new_session.heatmap_path else None,
        created_at=new_session.created_at,
        completed_at=new_session.completed_at
    )

@router.get("", response_model=list[AnalysisSessionResponse])
def list_analyses(
    limit: int = Query(50, ge=1, le=100),
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(AnalysisSession).order_by(AnalysisSession.created_at.desc())
    if status:
        query = query.filter(AnalysisSession.status == status)
    
    sessions = query.limit(limit).all()
    results = []
    for s in sessions:
        results.append(
            AnalysisSessionResponse(
                id=s.id,
                source_type=s.source_type,
                filename=s.filename,
                status=s.status,
                progress=s.progress,
                current_fps=s.current_fps,
                video_duration=s.video_duration,
                processing_duration=s.processing_duration,
                model_version=s.model_version,
                confidence_threshold=s.confidence_threshold,
                total_vehicle_count=s.total_vehicle_count,
                congestion_level=s.congestion_level,
                flow_rate_vpm=s.flow_rate_vpm,
                peak_interval=s.peak_interval,
                class_counts=json.loads(s.class_counts_json or "{}"),
                direction_counts=json.loads(s.direction_counts_json or "{}"),
                counting_line=json.loads(s.counting_line_json or "{}"),
                output_url=f"/api/analyses/{s.id}/output" if s.output_path and os.path.exists(s.output_path) else None,
                heatmap_url=f"/api/analyses/{s.id}/heatmap" if s.heatmap_path and os.path.exists(s.heatmap_path) else None,
                created_at=s.created_at,
                completed_at=s.completed_at,
                error_message=s.error_message
            )
        )
    return results

@router.get("/{id}", response_model=AnalysisSessionResponse)
def get_analysis(id: str, db: Session = Depends(get_db)):
    s = db.query(AnalysisSession).filter(AnalysisSession.id == id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Analysis session not found")

    return AnalysisSessionResponse(
        id=s.id,
        source_type=s.source_type,
        filename=s.filename,
        status=s.status,
        progress=s.progress,
        current_fps=s.current_fps,
        video_duration=s.video_duration,
        processing_duration=s.processing_duration,
        model_version=s.model_version,
        confidence_threshold=s.confidence_threshold,
        total_vehicle_count=s.total_vehicle_count,
        congestion_level=s.congestion_level,
        flow_rate_vpm=s.flow_rate_vpm,
        peak_interval=s.peak_interval,
        class_counts=json.loads(s.class_counts_json or "{}"),
        direction_counts=json.loads(s.direction_counts_json or "{}"),
        counting_line=json.loads(s.counting_line_json or "{}"),
        output_url=f"/api/analyses/{s.id}/output" if s.output_path and os.path.exists(s.output_path) else None,
        heatmap_url=f"/api/analyses/{s.id}/heatmap" if s.heatmap_path and os.path.exists(s.heatmap_path) else None,
        created_at=s.created_at,
        completed_at=s.completed_at,
        error_message=s.error_message
    )

@router.get("/{id}/status", response_model=AnalysisStatusResponse)
def get_analysis_status(id: str, db: Session = Depends(get_db)):
    s = db.query(AnalysisSession).filter(AnalysisSession.id == id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Analysis session not found")

    return AnalysisStatusResponse(
        id=s.id,
        status=s.status,
        progress=s.progress,
        current_fps=s.current_fps,
        total_vehicle_count=s.total_vehicle_count,
        congestion_level=s.congestion_level,
        error_message=s.error_message
    )

@router.get("/{id}/metrics", response_model=AnalysisMetricsResponse)
def get_analysis_metrics(id: str, db: Session = Depends(get_db)):
    s = db.query(AnalysisSession).filter(AnalysisSession.id == id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Analysis session not found")

    metrics_rows = db.query(TrafficMetric).filter(TrafficMetric.session_id == id).order_by(TrafficMetric.timestamp_sec.asc()).all()
    
    time_series = [
        MetricPoint(
            timestamp_sec=m.timestamp_sec,
            visible_vehicle_count=m.visible_vehicle_count,
            flow_rate=m.flow_rate,
            occupancy_estimate=m.occupancy_estimate,
            congestion_level=m.congestion_level
        )
        for m in metrics_rows
    ]

    class_counts = json.loads(s.class_counts_json or "{}")
    dir_counts = json.loads(s.direction_counts_json or "{}")

    # Compute descriptive Traffic DNA
    time_series_dicts = [
        {"timestamp_sec": m.timestamp_sec, "visible_vehicle_count": m.visible_vehicle_count, "congestion_level": m.congestion_level}
        for m in metrics_rows
    ]
    dna = TrafficDNAAnalyzer.compute(class_counts, dir_counts, s.flow_rate_vpm, time_series_dicts)

    return AnalysisMetricsResponse(
        session_id=s.id,
        total_vehicles=s.total_vehicle_count,
        flow_rate_vpm=s.flow_rate_vpm,
        congestion_level=s.congestion_level,
        peak_interval=s.peak_interval,
        class_counts=class_counts,
        direction_counts=dir_counts,
        time_series=time_series,
        traffic_dna=dna
    )

@router.get("/{id}/output")
def get_analysis_output(id: str, db: Session = Depends(get_db)):
    s = db.query(AnalysisSession).filter(AnalysisSession.id == id).first()
    if not s or not s.output_path or not os.path.exists(s.output_path):
        raise HTTPException(status_code=404, detail="Output file not found or analysis not completed")

    media_type = "video/mp4" if s.output_path.endswith(".mp4") else "image/jpeg"
    return FileResponse(
        path=s.output_path,
        media_type=media_type,
        filename=os.path.basename(s.output_path)
    )

@router.get("/{id}/heatmap")
def get_analysis_heatmap(id: str, db: Session = Depends(get_db)):
    s = db.query(AnalysisSession).filter(AnalysisSession.id == id).first()
    if not s or not s.heatmap_path or not os.path.exists(s.heatmap_path):
        raise HTTPException(status_code=404, detail="Heatmap file not found or analysis not completed")

    return FileResponse(
        path=s.heatmap_path,
        media_type="image/png",
        filename=os.path.basename(s.heatmap_path)
    )

@router.post("/{id}/cancel")
def cancel_analysis(id: str, db: Session = Depends(get_db)):
    s = db.query(AnalysisSession).filter(AnalysisSession.id == id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Analysis session not found")

    if s.status not in ["pending", "processing"]:
        return {"message": f"Session status is already '{s.status}', cannot cancel", "cancelled": False}

    success = cancel_video_processing(id)
    s.status = "cancelled"
    s.error_message = "Cancelled by user"
    db.commit()

    return {"message": "Analysis cancelled successfully", "cancelled": True}

@router.delete("/{id}")
def delete_analysis(id: str, db: Session = Depends(get_db)):
    s = db.query(AnalysisSession).filter(AnalysisSession.id == id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Analysis session not found")

    # Clean up files on disk safely
    for file_path in [s.original_path, s.output_path, s.heatmap_path]:
        if file_path and os.path.exists(file_path):
            try:
                # Do not delete bundled sample videos
                if str(SAMPLES_DIR) not in file_path:
                    os.remove(file_path)
            except Exception as e:
                logger.warning(f"Could not remove file {file_path}: {e}")

    db.delete(s)
    db.commit()

    return {"message": f"Session {id} deleted successfully", "deleted": True}
