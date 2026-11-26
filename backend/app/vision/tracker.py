import math
from typing import Optional

def calculate_iou(boxA: list[float], boxB: list[float]) -> float:
    xA = max(boxA[0], boxB[0])
    yA = max(boxA[1], boxB[1])
    xB = min(boxA[2], boxB[2])
    yB = min(boxA[3], boxB[3])

    interArea = max(0.0, xB - xA) * max(0.0, yB - yA)
    boxAArea = max(0.0, boxA[2] - boxA[0]) * max(0.0, boxA[3] - boxA[1])
    boxBArea = max(0.0, boxB[2] - boxB[0]) * max(0.0, boxB[3] - boxB[1])

    denom = boxAArea + boxBArea - interArea
    if denom <= 0:
        return 0.0
    return interArea / denom

def calculate_distance(p1: tuple[float, float], p2: tuple[float, float]) -> float:
    return math.hypot(p1[0] - p2[0], p1[1] - p2[1])

class Track:
    def __init__(self, track_id: int, detection: dict):
        self.track_id = track_id
        self.class_name = detection["class_name"]
        self.bbox = detection["bbox"]
        self.centroid = detection["centroid"]
        self.confidence = detection["confidence"]
        self.history: list[tuple[float, float]] = [self.centroid]
        self.direction = "Stationary"
        self.hits = 1
        self.age = 1
        self.time_since_update = 0
        self.has_crossed = False
        self.crossed_direction: Optional[str] = None

    def update(self, detection: dict):
        prev_centroid = self.centroid
        self.bbox = detection["bbox"]
        self.centroid = detection["centroid"]
        self.confidence = detection["confidence"]
        self.class_name = detection["class_name"]
        self.history.append(self.centroid)
        if len(self.history) > 35:
            self.history.pop(0)

        # Estimate movement direction
        dx = self.centroid[0] - prev_centroid[0]
        dy = self.centroid[1] - prev_centroid[1]
        dist = math.hypot(dx, dy)
        if dist > 2.0:
            if abs(dy) >= abs(dx):
                self.direction = "Southbound" if dy > 0 else "Northbound"
            else:
                self.direction = "Eastbound" if dx > 0 else "Westbound"

        self.hits += 1
        self.age += 1
        self.time_since_update = 0

    def mark_missed(self):
        self.age += 1
        self.time_since_update += 1

class VehicleTracker:
    def __init__(self, max_age: int = 15, iou_threshold: float = 0.3, distance_threshold: float = 130.0):
        self.max_age = max_age
        self.iou_threshold = iou_threshold
        self.distance_threshold = distance_threshold
        self.tracks: list[Track] = []
        self._next_id = 1

    def update(self, detections: list[dict]) -> list[Track]:
        """
        Updates tracked objects with new frame detections.
        Matches tracks based on IoU and centroid proximity.
        """
        unmatched_detections = set(range(len(detections)))
        unmatched_tracks = set(range(len(self.tracks)))

        # 1. First attempt: match by IoU
        matches: list[tuple[int, int]] = []
        for t_idx, track in enumerate(self.tracks):
            best_iou = 0.0
            best_d_idx = -1
            for d_idx in unmatched_detections:
                iou = calculate_iou(track.bbox, detections[d_idx]["bbox"])
                if iou > best_iou and iou >= self.iou_threshold:
                    best_iou = iou
                    best_d_idx = d_idx

            if best_d_idx != -1:
                matches.append((t_idx, best_d_idx))
                unmatched_detections.remove(best_d_idx)
                unmatched_tracks.remove(t_idx)

        # 2. Second attempt: match remaining by centroid distance
        for t_idx in list(unmatched_tracks):
            track = self.tracks[t_idx]
            best_dist = float("inf")
            best_d_idx = -1
            for d_idx in unmatched_detections:
                dist = calculate_distance(track.centroid, detections[d_idx]["centroid"])
                if dist < best_dist and dist <= self.distance_threshold:
                    best_dist = dist
                    best_d_idx = d_idx

            if best_d_idx != -1:
                matches.append((t_idx, best_d_idx))
                unmatched_detections.remove(best_d_idx)
                unmatched_tracks.remove(t_idx)

        # Update matched tracks
        for t_idx, d_idx in matches:
            self.tracks[t_idx].update(detections[d_idx])

        # Mark missed tracks
        for t_idx in unmatched_tracks:
            self.tracks[t_idx].mark_missed()

        # Create new tracks for remaining detections
        for d_idx in unmatched_detections:
            new_track = Track(self._next_id, detections[d_idx])
            self._next_id += 1
            self.tracks.append(new_track)

        # Prune dead tracks
        self.tracks = [t for t in self.tracks if t.time_since_update <= self.max_age]

        # Return currently visible tracks (updated in this frame or last frame)
        return [t for t in self.tracks if t.time_since_update == 0]
