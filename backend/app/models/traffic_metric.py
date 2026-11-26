import uuid
from sqlalchemy import Column, String, Float, Integer, ForeignKey, Index
from sqlalchemy.orm import relationship
from app.core.database import Base

class TrafficMetric(Base):
    __tablename__ = "traffic_metrics"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    session_id = Column(String(36), ForeignKey("analysis_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    timestamp_sec = Column(Float, nullable=False, index=True)
    frame_idx = Column(Integer, default=0)
    visible_vehicle_count = Column(Integer, default=0)
    flow_rate = Column(Float, default=0.0)
    occupancy_estimate = Column(Float, default=0.0)
    congestion_level = Column(String(30), default="Low")

    session = relationship("AnalysisSession", back_populates="traffic_metrics")

    __table_args__ = (
        Index("idx_session_time", "session_id", "timestamp_sec"),
    )
