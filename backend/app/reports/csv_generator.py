import io
import pandas as pd
from app.models.analysis import AnalysisSession

class CSVReportGenerator:
    @staticmethod
    def generate(session: AnalysisSession, events: list, metrics: list) -> str:
        """
        Generates CSV content as a string.
        """
        output = io.StringIO()

        # Section 1: Session Overview
        created_str = session.created_at.isoformat() if session.created_at else "N/A"
        output.write("# VISIONFLOW AI - INTELLIGENT TRAFFIC MONITORING REPORT\n")
        output.write(f"# Session ID,{session.id}\n")
        output.write(f"# Source File,{session.filename}\n")
        output.write(f"# Date Generated,{created_str}\n")
        output.write(f"# Total Vehicles Counted,{session.total_vehicle_count}\n")
        output.write(f"# Overall Congestion Level,{session.congestion_level}\n")
        output.write(f"# Traffic Flow Rate (VPM),{session.flow_rate_vpm}\n")
        output.write(f"# Peak Traffic Interval,{session.peak_interval}\n")
        output.write(f"# Model Version,{session.model_version}\n")
        output.write("\n")

        # Section 2: Time Series Metrics
        output.write("--- TRAFFIC METRICS OVER TIME ---\n")
        if metrics:
            metrics_data = [
                {
                    "timestamp_sec": round(m.timestamp_sec, 2),
                    "visible_vehicle_count": m.visible_vehicle_count,
                    "flow_rate_vpm": round(m.flow_rate, 1),
                    "occupancy_estimate_pct": round(m.occupancy_estimate, 1),
                    "congestion_level": m.congestion_level
                }
                for m in metrics
            ]
            df_metrics = pd.DataFrame(metrics_data)
            df_metrics.to_csv(output, index=False)
        else:
            output.write("No time-series metrics recorded\n")

        output.write("\n--- INDIVIDUAL VEHICLE TRACKING EVENTS ---\n")
        if events:
            events_data = [
                {
                    "track_id": e.track_id,
                    "vehicle_class": e.vehicle_class,
                    "confidence": round(e.confidence, 3),
                    "timestamp_sec": round(e.timestamp_sec, 2),
                    "direction": e.direction,
                    "line_crossing_event": e.crossing_event
                }
                for e in events
            ]
            df_events = pd.DataFrame(events_data)
            df_events.to_csv(output, index=False)
        else:
            output.write("No vehicle events recorded\n")

        return output.getvalue()
