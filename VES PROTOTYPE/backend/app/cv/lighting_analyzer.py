import cv2
import numpy as np
from app.models.session import LightingMetrics
from app.core.config import settings

class LightingAnalyzer:
    """
    Evaluates scene and presenter lighting metrics:
    - Overall luminance
    - Face region brightness
    - Left-to-right lighting asymmetry
    - Overexposure / blown-out highlight ratio
    - Underexposure / dark shadow ratio
    """
    def __init__(self):
        pass

    def analyze(self, frame_bgr: np.ndarray, face_box: tuple = None) -> LightingMetrics:
        # Convert to Lab and YCrCb color spaces for accurate luminance measurement
        lab = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2LAB)
        l_channel = lab[:, :, 0] # L channel (0-255)
        
        overall_brightness = float(np.mean(l_channel))
        
        # Face ROI brightness & asymmetry
        h, w = frame_bgr.shape[:2]
        if face_box:
            fx, fy, fw, fh = face_box
            face_roi_l = l_channel[fy:fy+fh, fx:fx+fw]
            face_brightness = float(np.mean(face_roi_l)) if face_roi_l.size > 0 else overall_brightness
            
            # Left half vs Right half of face for lighting balance
            half_w = fw // 2
            left_face_l = face_roi_l[:, :half_w]
            right_face_l = face_roi_l[:, half_w:]
            
            l_mean = float(np.mean(left_face_l)) if left_face_l.size > 0 else face_brightness
            r_mean = float(np.mean(right_face_l)) if right_face_l.size > 0 else face_brightness
            asymmetry_diff = abs(l_mean - r_mean)
        else:
            face_brightness = overall_brightness
            # Frame left vs right asymmetry
            left_l = l_channel[:, :w//2]
            right_l = l_channel[:, w//2:]
            asymmetry_diff = abs(float(np.mean(left_l)) - float(np.mean(right_l)))
            
        # Overexposure / Underexposure ratios
        total_pixels = h * w
        overexposed_pixels = np.sum(l_channel > 240)
        underexposed_pixels = np.sum(l_channel < 35)
        
        overexposed_ratio = float(overexposed_pixels / total_pixels)
        underexposed_ratio = float(underexposed_pixels / total_pixels)
        
        # Status determination & actionable recommendations
        status = "OPTIMAL"
        score = 92
        feedback = "Face illumination is balanced and clear."
        hardware_action = None
        
        if face_brightness < settings.MIN_OPTIMAL_BRIGHTNESS:
            status = "LOW_LIGHT"
            score = max(40, int(90 - (settings.MIN_OPTIMAL_BRIGHTNESS - face_brightness) * 0.9))
            feedback = "Lighting is slightly low. Increase front illumination or face a light source."
            hardware_action = "BOOST_FRONT_RING_LIGHT"
        elif face_brightness > settings.MAX_OPTIMAL_BRIGHTNESS:
            status = "OVEREXPOSED"
            score = max(45, int(90 - (face_brightness - settings.MAX_OPTIMAL_BRIGHTNESS) * 0.8))
            feedback = "Lighting is too intense. Diffuse light source or reduce exposure."
            hardware_action = "DIM_RING_LIGHT"
        elif asymmetry_diff > settings.MAX_LIGHTING_ASYMMETRY:
            status = "IMBALANCED"
            score = 76
            feedback = "Strong lighting shadow on one side. Add fill light to balance your face."
            hardware_action = "BALANCE_FILL_LIGHT"
        elif overexposed_ratio > settings.MAX_OVEREXPOSED_RATIO:
            status = "HARSH_HIGHLIGHTS"
            score = 78
            feedback = "Harsh highlight glares detected. Soften light angle slightly."
            
        return LightingMetrics(
            overall_brightness=round(overall_brightness, 1),
            face_brightness=round(face_brightness, 1),
            asymmetry_diff=round(asymmetry_diff, 1),
            overexposed_ratio=round(overexposed_ratio, 3),
            underexposed_ratio=round(underexposed_ratio, 3),
            lighting_status=status,
            score=score,
            feedback=feedback,
            hardware_action=hardware_action
        )
