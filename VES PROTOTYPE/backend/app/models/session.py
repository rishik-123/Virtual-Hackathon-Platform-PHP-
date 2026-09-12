from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid

class FramingMetrics(BaseModel):
    face_detected: bool = False
    face_count: int = 0
    center_x_offset: float = 0.0  # -0.5 (too left) to +0.5 (too right)
    center_y_offset: float = 0.0  # -0.5 (too high) to +0.5 (too low)
    face_area_ratio: float = 0.0  # face size relative to frame
    head_tilt_deg: float = 0.0
    status: str = "NO_FACE"       # OPTIMAL, TOO_LEFT, TOO_RIGHT, TOO_HIGH, TOO_LOW, TOO_CLOSE, TOO_FAR, NO_FACE, MULTIPLE_FACES
    score: int = 0
    feedback: str = "No face detected"

class GazeMetrics(BaseModel):
    estimated_gaze: str = "UNKNOWN" # GOOD, FAIR, NEEDS_IMPROVEMENT, UNKNOWN
    looking_at_camera: bool = False
    confidence: float = 0.0
    score: int = 0
    feedback: str = "Looking away from camera"

class PostureMetrics(BaseModel):
    posture_status: str = "UNKNOWN" # GOOD, SLOUCHED, TILTED_LEFT, TILTED_RIGHT, UNKNOWN
    shoulder_slope_deg: float = 0.0
    spine_alignment: float = 1.0     # 1.0 is vertical
    score: int = 0
    feedback: str = "Keep your shoulders level and upright"

class LightingMetrics(BaseModel):
    overall_brightness: float = 0.0   # 0 - 255
    face_brightness: float = 0.0      # 0 - 255
    asymmetry_diff: float = 0.0       # Left vs Right
    overexposed_ratio: float = 0.0    # 0 - 1
    underexposed_ratio: float = 0.0   # 0 - 1
    lighting_status: str = "GOOD"     # OPTIMAL, LOW_LIGHT, OVEREXPOSED, HARSH_SHADOW, IMBALANCED
    score: int = 0
    feedback: str = "Lighting is balanced and clear"
    hardware_action: Optional[str] = None # e.g. "INCREASE_RING_LIGHT_BRIGHTNESS"

class BackgroundMetrics(BaseModel):
    background_status: str = "GOOD"   # GOOD, FAIR, CLUTTERED, POOR_CONTRAST
    contrast_score: float = 0.0
    clutter_entropy: float = 0.0
    score: int = 0
    feedback: str = "Clean, professional background"

class AudioMetrics(BaseModel):
    dbfs: float = -60.0
    rms: float = 0.0
    is_silent: bool = True
    is_clipping: bool = False
    voice_detected: bool = False
    noise_level_dbfs: float = -50.0
    audio_status: str = "GOOD"        # OPTIMAL, TOO_QUIET, TOO_LOUD, CLIPPING, HIGH_NOISE, SILENT
    score: int = 0
    feedback: str = "Microphone level is clear"

class RealtimeAnalysisResult(BaseModel):
    timestamp_ms: int = Field(default_factory=lambda: int(datetime.utcnow().timestamp() * 1000))
    framing: FramingMetrics = Field(default_factory=FramingMetrics)
    gaze: GazeMetrics = Field(default_factory=GazeMetrics)
    posture: PostureMetrics = Field(default_factory=PostureMetrics)
    lighting: LightingMetrics = Field(default_factory=LightingMetrics)
    background: BackgroundMetrics = Field(default_factory=BackgroundMetrics)
    audio: AudioMetrics = Field(default_factory=AudioMetrics)
    overall_quality_score: int = 0
    coach_tip: str = "Welcome to VidyāStudio AI"
    coach_severity: str = "INFO"      # INFO, SUCCESS, WARNING, ALERT
    studio_readiness_score: int = 0

class TimelineEvent(BaseModel):
    timestamp_sec: float
    timestamp_formatted: str
    category: str                     # FRAMING, LIGHTING, AUDIO, GAZE, POSTURE, FILLER_WORD, PAUSE
    severity: str                     # INFO, WARNING, ALERT
    title: str
    description: str

class TranscriptSegment(BaseModel):
    id: int
    start_sec: float
    end_sec: float
    text: str
    filler_words: List[str] = Field(default_factory=list)

class FillerWordStats(BaseModel):
    total_words: int = 0
    filler_count: int = 0
    filler_rate_percent: float = 0.0
    frequent_fillers: Dict[str, int] = Field(default_factory=dict)

class SpeakingPaceStats(BaseModel):
    wpm: int = 0
    classification: str = "Optimal"  # Slow (<120), Optimal (120-160), Fast (>160)
    total_duration_sec: float = 0.0
    speaking_duration_sec: float = 0.0

class SilenceEvent(BaseModel):
    start_sec: float
    end_sec: float
    duration_sec: float
    formatted_interval: str

class PostRecordingReport(BaseModel):
    session_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    duration_sec: float = 0.0
    video_filename: Optional[str] = None
    
    # Scores
    overall_score: int = 0
    video_score: int = 0
    audio_score: int = 0
    presentation_score: int = 0
    
    # Detailed Sub-scores
    framing_score: int = 0
    lighting_score: int = 0
    gaze_score: int = 0
    posture_score: int = 0
    background_score: int = 0
    
    # Analytics
    speaking_pace: SpeakingPaceStats = Field(default_factory=SpeakingPaceStats)
    filler_stats: FillerWordStats = Field(default_factory=FillerWordStats)
    silence_events: List[SilenceEvent] = Field(default_factory=list)
    timeline: List[TimelineEvent] = Field(default_factory=list)
    transcript: List[TranscriptSegment] = Field(default_factory=list)
    full_transcript_text: str = ""
    
    # AI Summary & Actionable Recommendations
    summary_what_went_well: List[str] = Field(default_factory=list)
    summary_what_to_improve: List[str] = Field(default_factory=list)
    actionable_recommendations: List[str] = Field(default_factory=list)
    presentation_summary: str = ""

class HardwareState(BaseModel):
    device_name: str = "ESP32-SmartStudio-RingLight"
    connected: bool = False
    is_mock: bool = True
    light_intensity: int = 70         # 0 - 100%
    color_temperature_k: int = 4500   # 2700K (Warm) to 6500K (Cool)
    recording_indicator_active: bool = False
    motorized_tilt_deg: int = 0       # -30 to +30 deg
    last_command_sent: str = "INIT"
