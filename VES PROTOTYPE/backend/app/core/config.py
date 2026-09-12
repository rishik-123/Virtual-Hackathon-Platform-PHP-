from pathlib import Path
from pydantic import BaseModel
import os

BASE_DIR = Path(__file__).resolve().parent.parent.parent
WORKSPACE_DIR = BASE_DIR.parent
DATA_DIR = WORKSPACE_DIR / "data"
RECORDINGS_DIR = DATA_DIR / "recordings"
REPORTS_DIR = DATA_DIR / "reports"
MODELS_DIR = DATA_DIR / "models"

# Ensure runtime directories exist
for path in [DATA_DIR, RECORDINGS_DIR, REPORTS_DIR, MODELS_DIR]:
    path.mkdir(parents=True, exist_ok=True)

class Settings(BaseModel):
    APP_NAME: str = "VidyāStudio AI"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    DEBUG: bool = True
    
    # Storage Paths
    RECORDINGS_PATH: Path = RECORDINGS_DIR
    REPORTS_PATH: Path = REPORTS_DIR
    
    # Analysis Thresholds
    OPTIMAL_MIN_FACE_AREA: float = 0.08    # Too far if < 8% of frame
    OPTIMAL_MAX_FACE_AREA: float = 0.38    # Too close if > 38% of frame
    CENTER_TOLERANCE_X: float = 0.12       # Maximum deviation from horizontal center
    CENTER_TOLERANCE_Y: float = 0.15       # Maximum deviation from vertical sweetspot
    MAX_HEAD_TILT_DEG: float = 12.0        # Max allowable head tilt
    MAX_SHOULDER_SLOPE_DEG: float = 9.0    # Max shoulder slope
    
    # Lighting Thresholds (0-255 luminance scale)
    MIN_OPTIMAL_BRIGHTNESS: float = 85.0
    MAX_OPTIMAL_BRIGHTNESS: float = 195.0
    MAX_LIGHTING_ASYMMETRY: float = 40.0   # Left vs Right brightness delta
    MAX_OVEREXPOSED_RATIO: float = 0.08    # > 8% blown highlights
    
    # Audio Thresholds (dBFS)
    OPTIMAL_MIN_DBFS: float = -32.0
    OPTIMAL_MAX_DBFS: float = -8.0
    NOISE_FLOOR_MAX_DBFS: float = -45.0
    CLIPPING_THRESHOLD_DBFS: float = -1.0
    
    # Presentation / Speech Thresholds
    OPTIMAL_MIN_WPM: int = 120
    OPTIMAL_MAX_WPM: int = 160
    MIN_SILENCE_DURATION_SEC: float = 1.5
    
    # Filler Words Dictionary
    DEFAULT_FILLER_WORDS: list[str] = [
        "um", "uh", "like", "you know", "actually", "basically", 
        "literally", "sort of", "kind of", "i mean", "so yeah", 
        "right", "obviously", "essentially"
    ]
    
    # Scoring Weights (Sum to 1.0)
    WEIGHT_FRAMING: float = 0.25
    WEIGHT_LIGHTING: float = 0.20
    WEIGHT_AUDIO: float = 0.20
    WEIGHT_GAZE: float = 0.15
    WEIGHT_POSTURE: float = 0.10
    WEIGHT_BACKGROUND: float = 0.10

settings = Settings()
