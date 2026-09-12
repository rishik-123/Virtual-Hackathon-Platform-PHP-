import cv2
import numpy as np
import math
from app.models.session import FramingMetrics
from app.core.config import settings

class FaceFramingAnalyzer:
    """
    Analyzes face presence, position in the 3x3 framing grid, 
    distance to camera (face area ratio), and head tilt angle.
    """
    def __init__(self):
        # Haar cascades as fast, lightweight fallback & baseline
        self.face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        self.eye_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_eye.xml')

    def analyze(self, frame_bgr: np.ndarray, mp_face_results=None) -> FramingMetrics:
        h, w = frame_bgr.shape[:2]
        total_frame_area = h * w
        
        gray = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2GRAY)
        faces = self.face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60))
        
        face_count = len(faces)
        if face_count == 0:
            return FramingMetrics(
                face_detected=False,
                face_count=0,
                status="NO_FACE",
                score=15,
                feedback="No face detected. Please position yourself in front of the camera."
            )
        
        if face_count > 1:
            return FramingMetrics(
                face_detected=True,
                face_count=face_count,
                status="MULTIPLE_FACES",
                score=60,
                feedback="Multiple faces detected. Ensure only the primary presenter is in frame."
            )
        
        # Single face detected
        (x, y, fw, fh) = faces[0]
        face_area = fw * fh
        face_area_ratio = face_area / total_frame_area
        
        # Calculate center coordinates relative to frame [-0.5, +0.5]
        face_center_x = (x + fw / 2.0) / w - 0.5
        # Ideal vertical eye level in studio framing is around upper third (~0.35 from top, so offset from 0.40)
        face_center_y = (y + fh / 2.0) / h - 0.42
        
        # Estimate head tilt using eye centers if visible
        head_tilt_deg = 0.0
        face_roi_gray = gray[y:y+fh, x:x+fw]
        eyes = self.eye_cascade.detectMultiScale(face_roi_gray, scaleFactor=1.1, minNeighbors=3, minSize=(20, 20))
        if len(eyes) >= 2:
            # Sort eyes left to right
            eyes = sorted(eyes, key=lambda e: e[0])
            e1_center = (eyes[0][0] + eyes[0][2]/2, eyes[0][1] + eyes[0][3]/2)
            e2_center = (eyes[1][0] + eyes[1][2]/2, eyes[1][1] + eyes[1][3]/2)
            dx = e2_center[0] - e1_center[0]
            dy = e2_center[1] - e1_center[1]
            if dx > 0:
                head_tilt_deg = math.degrees(math.atan2(dy, dx))
        
        # Determine Framing Status & Feedback
        status = "OPTIMAL"
        score = 95
        feedback = "Excellent framing and positioning."
        
        if face_area_ratio < settings.OPTIMAL_MIN_FACE_AREA:
            status = "TOO_FAR"
            score = 65
            feedback = "You are sitting too far from the camera. Move slightly closer."
        elif face_area_ratio > settings.OPTIMAL_MAX_FACE_AREA:
            status = "TOO_CLOSE"
            score = 60
            feedback = "You are too close to the camera. Move slightly back for professional framing."
        elif face_center_x < -settings.CENTER_TOLERANCE_X:
            status = "TOO_LEFT"
            score = 75
            feedback = "You are framed too far to the left. Move slightly right towards center."
        elif face_center_x > settings.CENTER_TOLERANCE_X:
            status = "TOO_RIGHT"
            score = 75
            feedback = "You are framed too far to the right. Move slightly left towards center."
        elif face_center_y < -settings.CENTER_TOLERANCE_Y:
            status = "TOO_HIGH"
            score = 78
            feedback = "Camera angle is too low or you are sitting too high. Lower your chair slightly."
        elif face_center_y > settings.CENTER_TOLERANCE_Y:
            status = "TOO_LOW"
            score = 78
            feedback = "You are sitting too low in the frame. Raise your seat or tilt camera down."
        elif abs(head_tilt_deg) > settings.MAX_HEAD_TILT_DEG:
            status = "HEAD_TILTED"
            score = 82
            feedback = f"Head tilted by {abs(head_tilt_deg):.1f}°. Keep your head level with the camera."
            
        return FramingMetrics(
            face_detected=True,
            face_count=1,
            center_x_offset=round(float(face_center_x), 3),
            center_y_offset=round(float(face_center_y), 3),
            face_area_ratio=round(float(face_area_ratio), 3),
            head_tilt_deg=round(float(head_tilt_deg), 1),
            status=status,
            score=score,
            feedback=feedback
        )
