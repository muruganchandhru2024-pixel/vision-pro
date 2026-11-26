import cv2
import numpy as np

class TrafficHeatmapGenerator:
    def __init__(self, width: int, height: int):
        self.width = width
        self.height = height
        self.density_grid = np.zeros((height, width), dtype=np.float32)

    def add_point(self, cx: float, cy: float, weight: float = 1.0):
        ix = int(round(cx))
        iy = int(round(cy))
        if 0 <= ix < self.width and 0 <= iy < self.height:
            self.density_grid[iy, ix] += weight

    def add_points_from_tracks(self, tracks):
        for track in tracks:
            cx, cy = track.centroid
            self.add_point(cx, cy, 1.0)

    def generate(
        self,
        background_frame: np.ndarray = None,
        blur_ksize: int = 51,
        alpha: float = 0.55
    ) -> np.ndarray:
        """
        Generates a smoothed spatial density heatmap.
        Blends with the background frame if provided.
        """
        if np.max(self.density_grid) == 0:
            # Empty heatmap
            if background_frame is not None:
                return background_frame.copy()
            return np.zeros((self.height, self.width, 3), dtype=np.uint8)

        # 1. Apply Gaussian blur to disperse points into continuous smooth concentration fields
        k = blur_ksize if blur_ksize % 2 == 1 else blur_ksize + 1
        blurred = cv2.GaussianBlur(self.density_grid, (k, k), 0)

        # 2. Normalize to 0-255 uint8
        norm = cv2.normalize(blurred, None, 0, 255, cv2.NORM_MINMAX)
        heatmap_gray = norm.astype(np.uint8)

        # 3. Apply Jet or Inferno colormap (Jet: blue -> green -> yellow -> red)
        heatmap_color = cv2.applyColorMap(heatmap_gray, cv2.COLORMAP_JET)

        # Mask out zero-density regions so background shows through cleanly
        mask = (heatmap_gray > 10).astype(np.uint8)

        if background_frame is not None:
            bg = background_frame.copy()
            if bg.shape[:2] != (self.height, self.width):
                bg = cv2.resize(bg, (self.width, self.height))

            # Blend where mask is active
            blended = cv2.addWeighted(heatmap_color, alpha, bg, 1.0 - alpha, 0)
            result = np.where(mask[:, :, None] == 1, blended, bg)
            return result
        else:
            return heatmap_color
