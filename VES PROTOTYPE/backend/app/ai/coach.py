from typing import Tuple
from app.models.session import (
    FramingMetrics, LightingMetrics, AudioMetrics, GazeMetrics, PostureMetrics, BackgroundMetrics
)

class LiveAICoach:
    """
    Real-time AI Production Assistant delivering prioritized, actionable coaching feedback.
    Evaluates physical presentation criteria in prioritized hierarchy.
    """
    @staticmethod
    def generate_coach_tip(
        framing: FramingMetrics,
        lighting: LightingMetrics,
        audio: AudioMetrics,
        gaze: GazeMetrics,
        posture: PostureMetrics,
        background: BackgroundMetrics
    ) -> Tuple[str, str]: # (tip_message, severity: "INFO" | "SUCCESS" | "WARNING" | "ALERT")
        
        # Priority 1: Face Presence & Framing
        if not framing.face_detected:
            return "No presenter in frame. Please step in front of the camera.", "ALERT"
        if framing.status == "MULTIPLE_FACES":
            return "Multiple people detected. Ensure only you are in the primary frame.", "WARNING"
        if framing.status in ["TOO_CLOSE", "TOO_FAR"]:
            return framing.feedback, "WARNING"
        if framing.status in ["TOO_LEFT", "TOO_RIGHT", "TOO_HIGH", "TOO_LOW"]:
            return framing.feedback, "WARNING"
            
        # Priority 2: Audio Quality
        if audio.is_clipping:
            return "Microphone audio is clipping! Speak slightly softer or lower mic sensitivity.", "ALERT"
        if audio.audio_status == "HIGH_NOISE":
            return audio.feedback, "WARNING"
            
        # Priority 3: Lighting Quality
        if lighting.lighting_status in ["LOW_LIGHT", "OVEREXPOSED", "IMBALANCED"]:
            return lighting.feedback, "WARNING"
            
        # Priority 4: Gaze & Eye Contact
        if gaze.estimated_gaze == "NEEDS_IMPROVEMENT":
            return "Try looking directly into the camera lens to engage your readers.", "INFO"
            
        # Priority 5: Posture Alignment
        if posture.posture_status in ["TILTED_LEFT", "TILTED_RIGHT", "SLOUCHED"]:
            return posture.feedback, "INFO"
            
        # Priority 6: Background Quality
        if background.background_status in ["CLUTTERED", "POOR_CONTRAST"]:
            return background.feedback, "INFO"
            
        # All checks optimal
        return "Studio setup is optimal! You are framed well with clear lighting and audio.", "SUCCESS"

ai_coach = LiveAICoach()
