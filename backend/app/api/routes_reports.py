import os
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response, FileResponse
from sqlalchemy.orm import Session

from app.core.config import REPORTS_DIR
from app.core.database import get_db
from app.models.analysis import AnalysisSession
from app.models.vehicle_event import VehicleEvent
from app.models.traffic_metric import TrafficMetric
from app.models.report import Report
from app.reports.csv_generator import CSVReportGenerator
from app.reports.pdf_generator import PDFReportGenerator

router = APIRouter(prefix="/reports", tags=["reports"])

@router.get("/{id}/csv")
def download_csv_report(id: str, db: Session = Depends(get_db)):
    session = db.query(AnalysisSession).filter(AnalysisSession.id == id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Analysis session not found")

    events = db.query(VehicleEvent).filter(VehicleEvent.session_id == id).all()
    metrics = db.query(TrafficMetric).filter(TrafficMetric.session_id == id).order_by(TrafficMetric.timestamp_sec.asc()).all()

    csv_content = CSVReportGenerator.generate(session, events, metrics)
    filename = f"visionflow_{session.id[:8]}_report.csv"

    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )

@router.get("/{id}/pdf")
def download_pdf_report(id: str, db: Session = Depends(get_db)):
    session = db.query(AnalysisSession).filter(AnalysisSession.id == id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Analysis session not found")

    pdf_filename = f"visionflow_{session.id[:8]}_report.pdf"
    pdf_path = str(REPORTS_DIR / pdf_filename)

    # Generate PDF from real session data
    try:
        PDFReportGenerator.generate(session, pdf_path)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to compile PDF report: {e}")

    # Record report generation in DB
    rep_record = Report(
        session_id=session.id,
        report_type="pdf",
        file_path=pdf_path
    )
    db.add(rep_record)
    db.commit()

    return FileResponse(
        path=pdf_path,
        media_type="application/pdf",
        filename=pdf_filename
    )
