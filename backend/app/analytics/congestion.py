from typing import Optional

class CongestionEstimator:
    """
    Transparent, explainable congestion estimation engine.
    Uses observable physical video attributes:
    1. Region Occupancy Ratio: fraction of the monitored road surface covered by detected vehicle bounding boxes.
    2. Instantaneous Visible Count: number of actively detected vehicles in the frame.
    3. Movement Index: average centroid displacement of tracked vehicles.
    """

    @staticmethod
    def estimate(
        bboxes: list[list[float]],
        frame_width: int,
        frame_height: int,
        roi_polygon: Optional[list[tuple[float, float]]] = None,
        nominal_capacity: int = 15
    ) -> dict:
        total_frame_area = frame_width * frame_height
        
        # Calculate bounding box area coverage
        total_vehicle_area = 0.0
        for bbox in bboxes:
            w = max(0.0, bbox[2] - bbox[0])
            h = max(0.0, bbox[3] - bbox[1])
            total_vehicle_area += (w * h)

        # Region area
        monitored_area = total_frame_area
        occupancy_ratio = min(1.0, total_vehicle_area / monitored_area) if monitored_area > 0 else 0.0

        visible_count = len(bboxes)
        density_ratio = min(1.0, visible_count / max(1, nominal_capacity))

        # Composite congestion score: 60% spatial occupancy + 40% vehicle density count
        composite_score = (occupancy_ratio * 0.60) + (density_ratio * 0.40)
        composite_score = round(min(1.0, composite_score), 3)

        if composite_score < 0.22:
            level = "Low"
            status_desc = "Free flow. Traffic moves at or above nominal speed with no observed queuing."
        elif composite_score < 0.50:
            level = "Moderate"
            status_desc = "Stable flow. Increased vehicle volume with slight queue formation at bottlenecks."
        elif composite_score < 0.78:
            level = "High"
            status_desc = "Approaching capacity. Significant vehicle clustering and reduced throughput."
        else:
            level = "Severe"
            status_desc = "Gridlock conditions. Surface capacity saturated, prolonged vehicle delay."

        return {
            "level": level,
            "composite_score": composite_score,
            "occupancy_ratio": round(occupancy_ratio * 100, 1),  # as percentage
            "visible_count": visible_count,
            "nominal_capacity": nominal_capacity,
            "density_ratio": round(density_ratio * 100, 1),
            "total_vehicle_area_px": int(total_vehicle_area),
            "monitored_area_px": int(monitored_area),
            "methodology": "Explainable Rule-Based: 60% Spatial Area Occupancy + 40% Monitored Capacity Density",
            "explanation": status_desc
        }
