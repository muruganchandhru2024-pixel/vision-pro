from typing import Optional
from app.vision.tracker import Track

def ccw(A: tuple[float, float], B: tuple[float, float], C: tuple[float, float]) -> bool:
    return (C[1] - A[1]) * (B[0] - A[0]) > (B[1] - A[1]) * (C[0] - A[0])

def intersect(A: tuple[float, float], B: tuple[float, float], C: tuple[float, float], D: tuple[float, float]) -> bool:
    return (ccw(A, C, D) != ccw(B, C, D)) and (ccw(A, B, C) != ccw(A, B, D))

def get_line_side(line_p1: tuple[float, float], line_p2: tuple[float, float], pt: tuple[float, float]) -> float:
    # Cross product: (x2 - x1)*(y - y1) - (y2 - y1)*(x - x1)
    return (line_p2[0] - line_p1[0]) * (pt[1] - line_p1[1]) - (line_p2[1] - line_p1[1]) * (pt[0] - line_p1[0])

class VirtualLineCounter:
    def __init__(
        self,
        line_p1: tuple[float, float],
        line_p2: tuple[float, float],
        dir1_name: str = "Southbound",
        dir2_name: str = "Northbound"
    ):
        self.line_p1 = line_p1
        self.line_p2 = line_p2
        self.dir1_name = dir1_name
        self.dir2_name = dir2_name
        
        self.total_crossed = 0
        self.class_counts: dict[str, int] = {}
        self.direction_counts: dict[str, int] = {dir1_name: 0, dir2_name: 0}
        self.crossed_track_ids: set[int] = set()

    def check_crossing(self, track: Track, timestamp_sec: float) -> Optional[dict]:
        """
        Checks if a tracked vehicle's trajectory intersected the counting line in the last step.
        Returns crossing event dict if crossed for the first time, else None.
        """
        if track.track_id in self.crossed_track_ids:
            return None

        if len(track.history) < 2:
            return None

        prev_pt = track.history[-2]
        curr_pt = track.centroid

        # Check line segment intersection
        if intersect(self.line_p1, self.line_p2, prev_pt, curr_pt):
            # Determine direction using cross-product sign transition
            side_prev = get_line_side(self.line_p1, self.line_p2, prev_pt)
            side_curr = get_line_side(self.line_p1, self.line_p2, curr_pt)

            direction = self.dir1_name if side_curr > side_prev else self.dir2_name

            # Record crossing
            self.crossed_track_ids.add(track.track_id)
            track.has_crossed = True
            track.crossed_direction = direction

            self.total_crossed += 1
            self.class_counts[track.class_name] = self.class_counts.get(track.class_name, 0) + 1
            self.direction_counts[direction] = self.direction_counts.get(direction, 0) + 1

            return {
                "track_id": track.track_id,
                "vehicle_class": track.class_name,
                "confidence": track.confidence,
                "direction": direction,
                "timestamp_sec": timestamp_sec,
                "centroid": curr_pt,
                "bbox": track.bbox
            }

        return None
