import cv2
import numpy as np
from app.models.session import BackgroundMetrics

class BackgroundAnalyzer:
    """
    Evaluates background cleanliness, visual clutter entropy, 
    and contrast against presenter silhouette.
    """
    def __init__(self):
        pass

    def analyze(self, frame_bgr: np.ndarray, face_box: tuple = None) -> BackgroundMetrics:
        h, w = frame_bgr.shape[:2]
        gray = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2GRAY)
        
        # Mask out face region if present to isolate background
        bg_mask = np.ones((h, w), dtype=np.uint8) * 255
        face_mean_brightness = 128.0
        
        if face_box:
            fx, fy, fw, fh = face_box
            # Exclude presenter area (face + torso estimate)
            py_end = min(h, fy + int(fh * 3.0))
            px_start = max(0, fx - int(fw * 0.7))
            px_end = min(w, fx + int(fw * 1.7))
            bg_mask[fy:py_end, px_start:px_end] = 0
            
            face_roi = gray[fy:fy+fh, fx:fx+fw]
            if face_roi.size > 0:
                face_mean_brightness = float(np.mean(face_roi))
                
        # Background pixels
        bg_pixels = gray[bg_mask > 0]
        if bg_pixels.size == 0:
            bg_pixels = gray
            
        bg_mean_brightness = float(np.mean(bg_pixels))
        
        # Contrast between presenter face and background
        contrast_score = abs(face_mean_brightness - bg_mean_brightness)
        
        # Calculate visual clutter using Laplacian variance / edge density in background
        bg_edges = cv2.Canny(gray, 60, 180)
        bg_edge_pixels = bg_edges[bg_mask > 0]
        clutter_entropy = float(np.mean(bg_edge_pixels)) if bg_edge_pixels.size > 0 else 10.0
        
        status = "GOOD"
        score = 90
        feedback = "Background is clean and non-distracting."
        
        if clutter_entropy > 45.0:
            status = "CLUTTERED"
            score = 72
            feedback = "Background appears busy. Consider using a cleaner background or enabling background blur."
        elif contrast_score < 20.0:
            status = "POOR_CONTRAST"
            score = 76
            feedback = "Presenter blends slightly into the background. Adjust lighting or clothing contrast."
        elif bg_mean_brightness < 40.0:
            status = "TOO_DARK"
            score = 80
            feedback = "Background is very dark. Subtle ambient lighting will add depth."
            
        return BackgroundMetrics(
            background_status=status,
            contrast_score=round(contrast_score, 1),
            clutter_entropy=round(clutter_entropy, 1),
            score=score,
            feedback=feedback
        )

    def apply_background_blur(self, frame_bgr: np.ndarray, face_box: tuple = None, blur_strength: int = 25) -> np.ndarray:
        """Creates a smooth portrait studio depth-of-field background blur."""
        if not face_box:
            return frame_bgr
            
        h, w = frame_bgr.shape[:2]
        fx, fy, fw, fh = face_box
        
        # Create elliptical soft mask around presenter
        mask = np.zeros((h, w), dtype=np.uint8)
        center = (fx + fw // 2, fy + int(fh * 1.1))
        axes = (int(fw * 1.1), int(fh * 1.8))
        cv2.ellipse(mask, center, axes, 0, 0, 360, 255, -1)
        
        # Feather edge
        mask_feathered = cv2.GaussianBlur(mask, (51, 51), 0)
        alpha = (mask_feathered.astype(np.float32) / 255.0)[:, :, np.newaxis]
        
        # Blurred version
        blurred_bg = cv2.GaussianBlur(frame_bgr, (blur_strength, blur_strength), 0)
        
        # Blend
        composite = (frame_bgr.astype(np.float32) * alpha + blurred_bg.astype(np.float32) * (1.0 - alpha)).astype(np.uint8)
        return composite
