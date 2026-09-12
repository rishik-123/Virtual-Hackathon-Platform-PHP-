from app.core.config import settings
from app.models.session import (
    FramingMetrics, LightingMetrics, AudioMetrics, GazeMetrics, PostureMetrics, BackgroundMetrics
)

class StudioScoringEngine:
    """
    Computes overall studio live quality score (0 - 100) and readiness percentage.
    
    Formula:
    Score = (Framing * 0.25) + (Lighting * 0.20) + (Audio * 0.20) + 
            (Gaze * 0.15) + (Posture * 0.10) + (Background * 0.10)
    """
    @staticmethod
    def calculate_overall_score(
        framing: FramingMetrics,
        lighting: LightingMetrics,
        audio: AudioMetrics,
        gaze: GazeMetrics,
        posture: PostureMetrics,
        background: BackgroundMetrics
    ) -> int:
        
        # If no face is detected, the framing score acts as a primary gate
        if not framing.face_detected:
            effective_framing = 10
            effective_gaze = 20
            effective_posture = 30
        else:
            effective_framing = framing.score
            effective_gaze = gaze.score
            effective_posture = posture.score

        weighted_score = (
            effective_framing * settings.WEIGHT_FRAMING +
            lighting.score * settings.WEIGHT_LIGHTING +
            audio.score * settings.WEIGHT_AUDIO +
            effective_gaze * settings.WEIGHT_GAZE +
            effective_posture * settings.WEIGHT_POSTURE +
            background.score * settings.WEIGHT_BACKGROUND
        )
        
        return int(round(max(0, min(100, weighted_score))))

    @staticmethod
    def calculate_readiness_score(
        framing: FramingMetrics,
        lighting: LightingMetrics,
        audio: AudioMetrics,
        gaze: GazeMetrics,
        posture: PostureMetrics,
        background: BackgroundMetrics
    ) -> int:
        """
        Pre-recording checklist readiness score.
        Requires camera, microphone, and face detected for a pass (>75%).
        """
        if not framing.face_detected:
            return 25
            
        base = 40
        if framing.score >= 70:
            base += 15
        if lighting.score >= 70:
            base += 15
        if audio.score >= 70:
            base += 15
        if posture.score >= 70:
            base += 8
        if background.score >= 70:
            base += 7
            
        return min(100, base)

scoring_engine = StudioScoringEngine()
