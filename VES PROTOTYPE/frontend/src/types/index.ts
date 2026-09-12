export interface FramingMetrics {
  face_detected: boolean;
  face_count: number;
  center_x_offset: number;
  center_y_offset: number;
  face_area_ratio: number;
  head_tilt_deg: number;
  status: 'OPTIMAL' | 'TOO_LEFT' | 'TOO_RIGHT' | 'TOO_HIGH' | 'TOO_LOW' | 'TOO_CLOSE' | 'TOO_FAR' | 'NO_FACE' | 'MULTIPLE_FACES' | 'HEAD_TILTED';
  score: number;
  feedback: string;
}

export interface GazeMetrics {
  estimated_gaze: 'GOOD' | 'FAIR' | 'NEEDS_IMPROVEMENT' | 'UNKNOWN';
  looking_at_camera: boolean;
  confidence: number;
  score: number;
  feedback: string;
}

export interface PostureMetrics {
  posture_status: 'GOOD' | 'SLOUCHED' | 'TILTED_LEFT' | 'TILTED_RIGHT' | 'UNKNOWN';
  shoulder_slope_deg: number;
  spine_alignment: number;
  score: number;
  feedback: string;
}

export interface LightingMetrics {
  overall_brightness: number;
  face_brightness: number;
  asymmetry_diff: number;
  overexposed_ratio: number;
  underexposed_ratio: number;
  lighting_status: 'OPTIMAL' | 'LOW_LIGHT' | 'OVEREXPOSED' | 'HARSH_SHADOW' | 'IMBALANCED' | 'HARSH_HIGHLIGHTS';
  score: number;
  feedback: string;
  hardware_action?: string | null;
}

export interface BackgroundMetrics {
  background_status: 'GOOD' | 'FAIR' | 'CLUTTERED' | 'POOR_CONTRAST' | 'TOO_DARK';
  contrast_score: number;
  clutter_entropy: number;
  score: number;
  feedback: string;
}

export interface AudioMetrics {
  dbfs: number;
  rms: number;
  is_silent: boolean;
  is_clipping: boolean;
  voice_detected: boolean;
  noise_level_dbfs: number;
  audio_status: 'OPTIMAL' | 'TOO_QUIET' | 'TOO_LOUD' | 'CLIPPING' | 'HIGH_NOISE' | 'SILENT';
  score: number;
  feedback: string;
}

export interface RealtimeAnalysisResult {
  timestamp_ms: number;
  framing: FramingMetrics;
  gaze: GazeMetrics;
  posture: PostureMetrics;
  lighting: LightingMetrics;
  background: BackgroundMetrics;
  audio: AudioMetrics;
  overall_quality_score: number;
  coach_tip: string;
  coach_severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  studio_readiness_score: number;
}

export interface TimelineEvent {
  timestamp_sec: number;
  timestamp_formatted: string;
  category: string;
  severity: 'INFO' | 'WARNING' | 'ALERT';
  title: string;
  description: string;
}

export interface TranscriptSegment {
  id: number;
  start_sec: number;
  end_sec: number;
  text: string;
  filler_words: string[];
}

export interface FillerWordStats {
  total_words: number;
  filler_count: number;
  filler_rate_percent: number;
  frequent_fillers: Record<string, number>;
}

export interface SpeakingPaceStats {
  wpm: number;
  classification: 'Slow' | 'Optimal' | 'Fast';
  total_duration_sec: number;
  speaking_duration_sec: number;
}

export interface SilenceEvent {
  start_sec: number;
  end_sec: number;
  duration_sec: number;
  formatted_interval: string;
}

export interface PostRecordingReport {
  session_id: string;
  created_at: string;
  duration_sec: number;
  video_filename?: string;
  overall_score: number;
  video_score: number;
  audio_score: number;
  presentation_score: number;
  framing_score: number;
  lighting_score: number;
  gaze_score: number;
  posture_score: number;
  background_score: number;
  speaking_pace: SpeakingPaceStats;
  filler_stats: FillerWordStats;
  silence_events: SilenceEvent[];
  timeline: TimelineEvent[];
  transcript: TranscriptSegment[];
  full_transcript_text: string;
  summary_what_went_well: string[];
  summary_what_to_improve: string[];
  actionable_recommendations: string[];
  presentation_summary: string;
}

export interface HardwareState {
  device_name: string;
  connected: boolean;
  is_mock: boolean;
  light_intensity: number;
  color_temperature_k: number;
  recording_indicator_active: boolean;
  motorized_tilt_deg: number;
  last_command_sent: string;
}

export interface StudioSettings {
  selectedCameraId: string;
  selectedMicId: string;
  fillerWords: string[];
  optimalMinWpm: number;
  optimalMaxWpm: number;
  enableBackgroundBlur: boolean;
  enableTeleprompter: boolean;
  esp32Endpoint: string;
  useDemoMode: boolean;
}
