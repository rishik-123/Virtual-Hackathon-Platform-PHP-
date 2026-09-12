import cv2
import numpy as np
import base64
from typing import Dict, Any, Tuple, Optional
from app.cv.face_framing import FaceFramingAnalyzer
from app.cv.gaze_detector import CameraGazeEstimator
from app.cv.posture_detector import PostureAnalyzer
from app.cv.lighting_analyzer import LightingAnalyzer
from app.cv.background_analyzer import BackgroundAnalyzer
from app.models.session import (
    FramingMetrics, GazeMetrics, PostureMetrics, LightingMetrics, BackgroundMetrics
)

class CVPipeline:
    """
    Unified Computer Vision Engine for VidyāStudio AI.
    Integrates Framing, Gaze, Posture, Lighting, and Background analysis
    in a single optimized execution pass.
    """
    def __init__(self):
        self.framing_analyzer = FaceFramingAnalyzer()
        self.gaze_estimator = CameraGazeEstimator()
        self.posture_analyzer = PostureAnalyzer()
        self.lighting_analyzer = LightingAnalyzer()
        self.background_analyzer = BackgroundAnalyzer()
        self.face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

    def decode_base64_frame(self, base64_str: str) -> Optional[np.ndarray]:
        try:
            if "," in base64_str:
                base64_str = base64_str.split(",")[1]
            img_bytes = base64.b64decode(base64_str)
            nparr = np.frombuffer(img_bytes, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            return frame
        except Exception as e:
            return None

    def analyze_frame(self, frame_bgr: np.ndarray) -> Tuple[FramingMetrics, GazeMetrics, PostureMetrics, LightingMetrics, BackgroundMetrics, Optional[tuple]]:
        h, w = frame_bgr.shape[:2]
        gray = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2GRAY)
        
        # Primary face detection
        faces = self.face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60))
        primary_face_box = tuple(faces[0]) if len(faces) > 0 else None
        
        framing = self.framing_analyzer.analyze(frame_bgr)
        gaze = self.gaze_estimator.analyze(frame_bgr, primary_face_box)
        posture = self.posture_analyzer.analyze(frame_bgr, primary_face_box)
        lighting = self.lighting_analyzer.analyze(frame_bgr, primary_face_box)
        background = self.background_analyzer.analyze(frame_bgr, primary_face_box)
        
        return framing, gaze, posture, lighting, background, primary_face_box

cv_pipeline = CVPipeline()
