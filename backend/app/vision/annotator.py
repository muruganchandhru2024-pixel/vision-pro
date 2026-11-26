import cv2
import numpy as np
from app.vision.tracker import Track

# Color definitions (BGR for OpenCV)
CYAN = (255, 229, 0)       # #00E5FF in BGR
PURPLE = (247, 85, 168)    # #A855F7 in BGR
GREEN = (94, 197, 34)      # #22C55E in BGR
AMBER = (11, 158, 245)     # #F59E0B in BGR
RED = (68, 68, 239)        # #EF4444 in BGR
WHITE = (255, 255, 255)
DARK_BG = (16, 25, 37)     # #101925 in BGR

CLASS_COLORS = {
    "car": CYAN,
    "motorcycle": PURPLE,
    "bus": AMBER,
    "truck": RED,
    "bicycle": GREEN,
}

def draw_corner_rect(
    img: np.ndarray,
    pt1: tuple[int, int],
    pt2: tuple[int, int],
    color: tuple[int, int, int],
    thickness: int = 2,
    corner_length: int = 12
):
    x1, y1 = pt1
    x2, y2 = pt2
    w = x2 - x1
    h = y2 - y1
    cl = min(corner_length, w // 3, h // 3)

    # Main semi-transparent or thin box
    cv2.rectangle(img, (x1, y1), (x2, y2), color, 1)

    # Top-Left corner
    cv2.line(img, (x1, y1), (x1 + cl, y1), color, thickness)
    cv2.line(img, (x1, y1), (x1, y1 + cl), color, thickness)

    # Top-Right corner
    cv2.line(img, (x2, y1), (x2 - cl, y1), color, thickness)
    cv2.line(img, (x2, y1), (x2, y1 + cl), color, thickness)

    # Bottom-Left corner
    cv2.line(img, (x1, y2), (x1 + cl, y2), color, thickness)
    cv2.line(img, (x1, y2), (x1, y2 - cl), color, thickness)

    # Bottom-Right corner
    cv2.line(img, (x2, y2), (x2 - cl, y2), color, thickness)
    cv2.line(img, (x2, y2), (x2, y2 - cl), color, thickness)

class FrameAnnotator:
    @staticmethod
    def annotate(
        frame: np.ndarray,
        active_tracks: list[Track],
        total_crossed: int = 0,
        current_fps: float = 0.0,
        congestion_level: str = "Low",
        counting_line: tuple[tuple[float, float], tuple[float, float]] = None,
        roi_polygon: list[tuple[float, float]] = None
    ) -> np.ndarray:
        annotated = frame.copy()
        h, w = frame.shape[:2]

        # 1. Draw ROI if specified
        if roi_polygon and len(roi_polygon) >= 3:
            pts = np.array([[int(p[0] * w), int(p[1] * h)] for p in roi_polygon], np.int32)
            cv2.polylines(annotated, [pts], isClosed=True, color=(120, 120, 120), thickness=1, lineType=cv2.LINE_AA)

        # 2. Draw Counting Line
        if counting_line:
            p1 = (int(counting_line[0][0] * w), int(counting_line[0][1] * h))
            p2 = (int(counting_line[1][0] * w), int(counting_line[1][1] * h))
            # Glow effect
            cv2.line(annotated, p1, p2, (100, 100, 100), 4, lineType=cv2.LINE_AA)
            cv2.line(annotated, p1, p2, CYAN, 2, lineType=cv2.LINE_AA)
            cv2.circle(annotated, p1, 5, CYAN, -1)
            cv2.circle(annotated, p2, 5, CYAN, -1)
            # Label
            mid_x = (p1[0] + p2[0]) // 2
            mid_y = (p1[1] + p2[1]) // 2 - 8
            cv2.putText(
                annotated,
                f"COUNT LINE [{total_crossed} CROSSED]",
                (mid_x - 70, mid_y),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.45,
                CYAN,
                1,
                lineType=cv2.LINE_AA
            )

        # 3. Draw Tracks (Boxes, Labels, Trails)
        for track in active_tracks:
            x1, y1, x2, y2 = [int(v) for v in track.bbox]
            color = CLASS_COLORS.get(track.class_name.lower(), CYAN)

            # Draw trail history
            if len(track.history) > 1:
                trail_pts = np.array([[int(pt[0]), int(pt[1])] for pt in track.history], np.int32)
                cv2.polylines(annotated, [trail_pts], isClosed=False, color=color, thickness=2, lineType=cv2.LINE_AA)

            # Draw futuristic corner bounding box
            draw_corner_rect(annotated, (x1, y1), (x2, y2), color, thickness=2, corner_length=14)

            # Label badge
            label = f"#{track.track_id} {track.class_name.upper()} {int(track.confidence * 100)}%"
            font_scale = 0.42
            font_thick = 1
            (tw, th), baseline = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, font_scale, font_thick)
            
            badge_y1 = max(0, y1 - th - 8)
            badge_y2 = y1
            cv2.rectangle(annotated, (x1, badge_y1), (x1 + tw + 10, badge_y2), DARK_BG, -1)
            cv2.rectangle(annotated, (x1, badge_y1), (x1 + tw + 10, badge_y2), color, 1)
            cv2.putText(
                annotated,
                label,
                (x1 + 5, badge_y2 - 4),
                cv2.FONT_HERSHEY_SIMPLEX,
                font_scale,
                WHITE,
                font_thick,
                lineType=cv2.LINE_AA
            )

        # 4. Top Telemetry HUD Overlay
        hud_h = 36
        hud_overlay = annotated.copy()
        cv2.rectangle(hud_overlay, (0, 0), (w, hud_h), DARK_BG, -1)
        cv2.addWeighted(hud_overlay, 0.82, annotated, 0.18, 0, annotated)
        cv2.line(annotated, (0, hud_h), (w, hud_h), (50, 70, 95), 1)

        # Congestion badge color
        c_color = GREEN
        if congestion_level == "Moderate":
            c_color = AMBER
        elif congestion_level in ["High", "Severe"]:
            c_color = RED

        hud_text = (
            f"VISIONFLOW AI | ACTIVE: {len(active_tracks)} | "
            f"TOTAL CROSSED: {total_crossed} | "
            f"FPS: {current_fps:.1f} | "
            f"CONGESTION: {congestion_level.upper()}"
        )
        cv2.putText(
            annotated,
            hud_text,
            (14, 23),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.46,
            WHITE,
            1,
            lineType=cv2.LINE_AA
        )
        # Indicator dot for status
        cv2.circle(annotated, (w - 20, 18), 5, c_color, -1)

        return annotated
