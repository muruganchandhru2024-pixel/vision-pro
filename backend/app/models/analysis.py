import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Integer, DateTime, Text
from sqlalchemy.orm import relationship
from app.core.database import Base

class AnalysisSession(Base):
    __tablename__ = "analysis_sessions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    source_type = Column(String(30), nullable=False, default="video")  # video, image, webcam, sample
    filename = Column(String(255), nullable=False)
    original_path = Column(String(500), nullable=True)
    output_path = Column(String(500), nullable=True)
    heatmap_path = Column(String(500), nullable=True)
    
    status = Column(String(30), nullable=False, default="pending", index=True)  # pending, processing, completed, failed, cancelled
    progress = Column(Float, default=0.0)
    current_fps = Column(Float, default=0.0)
    
    video_duration = Column(Float, default=0.0)
    processing_duration = Column(Float, default=0.0)
    model_version = Column(String(50), default="yolov8n")
    confidence_threshold = Column(Float, default=0.35)
    
    total_vehicle_count = Column(Integer, default=0)
    congestion_level = Column(String(30), default="Low")  # Low, Moderate, High, Severe
    flow_rate_vpm = Column(Float, default=0.0)  # Vehicles Per Minute
    peak_interval = Column(String(50), default="N/A")
    
    class_counts_json = Column(Text, default="{}")
    direction_counts_json = Column(Text, default="{}")
    counting_line_json = Column(Text, default="{}")
    roi_json = Column(Text, default="{}")
    error_message = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    completed_at = Column(DateTime, nullable=True)

    # Relationships
    vehicle_events = relationship("VehicleEvent", back_populates="session", cascade="all, delete-orphan")
    traffic_metrics = relationship("TrafficMetric", back_populates="session", cascade="all, delete-orphan")
    reports = relationship("Report", back_populates="session", cascade="all, delete-orphan")
