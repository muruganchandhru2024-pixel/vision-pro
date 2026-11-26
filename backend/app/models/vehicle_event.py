import uuid
from sqlalchemy import Column, String, Float, Integer, Boolean, ForeignKey, Index
from sqlalchemy.orm import relationship
from app.core.database import Base

class VehicleEvent(Base):
    __tablename__ = "vehicle_events"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    session_id = Column(String(36), ForeignKey("analysis_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    track_id = Column(Integer, nullable=False, index=True)
    vehicle_class = Column(String(50), nullable=False, index=True)
    confidence = Column(Float, nullable=False)
    timestamp_sec = Column(Float, nullable=False)
    direction = Column(String(30), nullable=False, default="forward")
    crossing_event = Column(Boolean, default=False)
    bbox_json = Column(String(200), default="[]")
    centroid_x = Column(Float, default=0.0)
    centroid_y = Column(Float, default=0.0)

    session = relationship("AnalysisSession", back_populates="vehicle_events")

    __table_args__ = (
        Index("idx_session_track", "session_id", "track_id"),
    )
