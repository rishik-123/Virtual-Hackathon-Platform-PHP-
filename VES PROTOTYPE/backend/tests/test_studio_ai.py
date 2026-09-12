import sys
from pathlib import Path
backend_path = Path(__file__).resolve().parent.parent
if str(backend_path) not in sys.path:
    sys.path.insert(0, str(backend_path))

import pytest
import numpy as np
import cv2
from app.models.session import (
    FramingMetrics, LightingMetrics, AudioMetrics, GazeMetrics, PostureMetrics, BackgroundMetrics
)
from app.ai.scoring import scoring_engine
from app.ai.coach import ai_coach
from app.audio.audio_analyzer import audio_analyzer
from app.audio.speech_transcriber import speech_intelligence
from app.cv.face_framing import FaceFramingAnalyzer
from app.cv.lighting_analyzer import LightingAnalyzer
from app.cv.posture_detector import PostureAnalyzer
from app.cv.gaze_detector import CameraGazeEstimator
from app.hardware.mock_adapter import hardware_adapter
from app.services.session_service import session_service

def test_scoring_engine_calculation():
    framing = FramingMetrics(face_detected=True, score=90)
    lighting = LightingMetrics(score=80)
    audio = AudioMetrics(score=85)
    gaze = GazeMetrics(score=80)
    posture = PostureMetrics(score=90)
    background = BackgroundMetrics(score=85)
    
    # Expected: (90*0.25) + (80*0.20) + (85*0.20) + (80*0.15) + (90*0.10) + (85*0.10)
    # = 22.5 + 16.0 + 17.0 + 12.0 + 9.0 + 8.5 = 85
    score = scoring_engine.calculate_overall_score(framing, lighting, audio, gaze, posture, background)
    assert score == 85
    
def test_scoring_engine_no_face_gate():
    framing = FramingMetrics(face_detected=False, score=0)
    lighting = LightingMetrics(score=90)
    audio = AudioMetrics(score=90)
    gaze = GazeMetrics(score=90)
    posture = PostureMetrics(score=90)
    background = BackgroundMetrics(score=90)
    
    score = scoring_engine.calculate_overall_score(framing, lighting, audio, gaze, posture, background)
    assert score < 65 # Heavy penalty when presenter not detected

def test_ai_coach_priorities():
    # Priority 1: No Face
    framing = FramingMetrics(face_detected=False, score=10)
    lighting = LightingMetrics(score=90)
    audio = AudioMetrics(score=90)
    gaze = GazeMetrics(score=90)
    posture = PostureMetrics(score=90)
    background = BackgroundMetrics(score=90)
    tip, sev = ai_coach.generate_coach_tip(framing, lighting, audio, gaze, posture, background)
    assert sev == "ALERT"
    assert "No presenter" in tip

    # Priority 2: Audio Clipping
    framing.face_detected = True
    framing.status = "OPTIMAL"
    audio.is_clipping = True
    tip, sev = ai_coach.generate_coach_tip(framing, lighting, audio, gaze, posture, background)
    assert sev == "ALERT"
    assert "clipping" in tip.lower()

    # Priority 3: Low Light
    audio.is_clipping = False
    lighting.lighting_status = "LOW_LIGHT"
    lighting.feedback = "Lighting is low."
    tip, sev = ai_coach.generate_coach_tip(framing, lighting, audio, gaze, posture, background)
    assert sev == "WARNING"
    assert "Lighting is low" in tip

def test_speech_intelligence_filler_and_wpm():
    segments = [
        {"start_sec": 0.0, "end_sec": 3.0, "text": "Hello um everyone today we will actually discuss the chapter."},
        {"start_sec": 5.0, "end_sec": 9.0, "text": "Like you know this is basically a very important topic."}
    ]
    # Total duration = 10s (0.166 min)
    # Total words = 19
    # Filler count: "um", "actually", "like", "you know", "basically" = 5
    parsed, stats, pace, silences, full_text = speech_intelligence.analyze_transcript(segments, 10.0)
    
    assert stats.filler_count >= 4
    assert stats.total_words >= 15
    assert len(silences) >= 1 # Gap between 3.0 and 5.0 is 2.0s (> 1.5s threshold)
    assert pace.wpm > 0

def test_srt_export():
    segments = [
        {"start_sec": 0.0, "end_sec": 2.5, "text": "Welcome to the studio."}
    ]
    parsed, _, _, _, _ = speech_intelligence.analyze_transcript(segments, 3.0)
    srt = speech_intelligence.export_srt(parsed)
    assert "00:00:00,000 --> 00:00:02,500" in srt
    assert "Welcome to the studio." in srt

def test_audio_analysis_pcm():
    # Generate test 1kHz sine wave
    sr = 16000
    t = np.linspace(0, 0.5, int(sr * 0.5), endpoint=False)
    sine_wave = (np.sin(2 * np.pi * 1000 * t) * 0.5).astype(np.float32)
    
    metrics = audio_analyzer.analyze_pcm(sine_wave, sr)
    assert metrics.dbfs > -30.0
    assert not metrics.is_silent
    assert not metrics.is_clipping
    assert metrics.score >= 80

def test_hardware_adapter_state():
    assert hardware_adapter.set_light_level(85) is True
    assert hardware_adapter.get_state().light_intensity == 85
    assert hardware_adapter.set_recording_indicator(True) is True
    assert hardware_adapter.get_state().recording_indicator_active is True
    
    # Test Auto-adjustment trigger
    res = hardware_adapter.handle_ai_lighting_event("LOW_LIGHT", 60.0)
    assert res["status"] == "success"
    assert hardware_adapter.get_state().light_intensity >= 85

def test_cv_lighting_analysis():
    analyzer = LightingAnalyzer()
    # Create bright gray synthetic frame (128 luminance)
    frame = np.full((480, 640, 3), 128, dtype=np.uint8)
    metrics = analyzer.analyze(frame)
    assert metrics.overall_brightness > 100
    assert metrics.score >= 80

def test_session_report_generation():
    report = session_service.create_report(
        session_id="test-session-123",
        duration_sec=30.0,
        video_filename="test.webm",
        timeline_events=[{"timestamp_sec": 5.0, "category": "LIGHTING", "title": "Dim light", "description": "Front light low"}],
        transcript_raw=[{"start_sec": 0.0, "end_sec": 4.0, "text": "Good morning readers today we cover page 10."}],
        avg_metrics={"framing": 92, "lighting": 84, "gaze": 88, "posture": 90, "background": 88, "audio": 90}
    )
    assert report.session_id == "test-session-123"
    assert report.overall_score > 70
    assert len(report.timeline) >= 1
    assert len(report.summary_what_went_well) >= 1
