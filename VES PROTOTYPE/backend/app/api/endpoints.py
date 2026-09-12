from fastapi import APIRouter, UploadFile, File, Form, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.responses import Response, FileResponse
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import json
import base64
import numpy as np
from pathlib import Path
import logging

from app.core.config import settings, RECORDINGS_DIR, REPORTS_DIR
from app.models.session import (
    RealtimeAnalysisResult, PostRecordingReport, HardwareState,
    FramingMetrics, LightingMetrics, AudioMetrics, GazeMetrics, PostureMetrics, BackgroundMetrics
)
from app.cv.pipeline import cv_pipeline
from app.audio.audio_analyzer import audio_analyzer
from app.ai.scoring import scoring_engine
from app.ai.coach import ai_coach
from app.hardware.mock_adapter import hardware_adapter
from app.services.session_service import session_service

logger = logging.getLogger("vidyastudio.api")
router = APIRouter()

class FrameAnalysisRequest(BaseModel):
    image_base64: str
    audio_dbfs: Optional[float] = -50.0

class FinalizeReportRequest(BaseModel):
    session_id: str
    duration_sec: float
    video_filename: Optional[str] = None
    timeline_events: List[Dict[str, Any]] = []
    transcript_segments: List[Dict[str, Any]] = []
    avg_metrics: Dict[str, float] = {}

class HardwareLightRequest(BaseModel):
    intensity: int
    color_temp_k: Optional[int] = 4500

class HardwareTallyRequest(BaseModel):
    active: bool

class HardwareTiltRequest(BaseModel):
    degrees: int

@router.get("/health")
def health_check():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.VERSION,
        "hardware_mode": "MockSimulation (ESP32-Ready)",
        "offline_ai_active": True
    }

@router.post("/analyze/frame", response_model=RealtimeAnalysisResult)
def analyze_frame_endpoint(payload: FrameAnalysisRequest):
    frame = cv_pipeline.decode_base64_frame(payload.image_base64)
    if frame is None:
        raise HTTPException(status_code=400, detail="Invalid base64 image data")
        
    framing, gaze, posture, lighting, background, face_box = cv_pipeline.analyze_frame(frame)
    
    # Audio synthesis / level
    audio = AudioMetrics(
        dbfs=payload.audio_dbfs or -50.0,
        is_silent=(payload.audio_dbfs or -50.0) < -48.0,
        score=max(40, min(100, int(100 - abs(-20.0 - (payload.audio_dbfs or -50.0)) * 1.5)))
    )
    
    overall_score = scoring_engine.calculate_overall_score(
        framing, lighting, audio, gaze, posture, background
    )
    readiness_score = scoring_engine.calculate_readiness_score(
        framing, lighting, audio, gaze, posture, background
    )
    
    coach_tip, coach_severity = ai_coach.generate_coach_tip(
        framing, lighting, audio, gaze, posture, background
    )
    
    # Auto-adjust hardware in response to lighting status
    if lighting.hardware_action:
        hardware_adapter.handle_ai_lighting_event(lighting.lighting_status, lighting.face_brightness)
        
    return RealtimeAnalysisResult(
        framing=framing,
        gaze=gaze,
        posture=posture,
        lighting=lighting,
        background=background,
        audio=audio,
        overall_quality_score=overall_score,
        coach_tip=coach_tip,
        coach_severity=coach_severity,
        studio_readiness_score=readiness_score
    )

@router.post("/sessions/upload-recording")
async def upload_recording(
    session_id: str = Form(...),
    file: UploadFile = File(...)
):
    extension = Path(file.filename or "recording.webm").suffix or ".webm"
    saved_filename = f"{session_id}{extension}"
    target_path = RECORDINGS_DIR / saved_filename
    
    content = await file.read()
    with open(target_path, "wb") as out_file:
        out_file.write(content)
        
    return {
        "status": "success",
        "session_id": session_id,
        "video_filename": saved_filename,
        "size_bytes": len(content),
        "url": f"/recordings/{saved_filename}"
    }

@router.post("/sessions/finalize-report", response_model=PostRecordingReport)
def finalize_report(payload: FinalizeReportRequest):
    report = session_service.create_report(
        session_id=payload.session_id,
        duration_sec=payload.duration_sec,
        video_filename=payload.video_filename,
        timeline_events=payload.timeline_events,
        transcript_raw=payload.transcript_segments,
        avg_metrics=payload.avg_metrics
    )
    return report

@router.get("/sessions", response_model=List[Dict[str, Any]])
def list_sessions():
    return session_service.list_sessions()

@router.get("/sessions/{session_id}", response_model=PostRecordingReport)
def get_session(session_id: str):
    report = session_service.get_report(session_id)
    if not report:
        raise HTTPException(status_code=404, detail="Session report not found")
    return report

@router.get("/sessions/{session_id}/srt")
def download_srt(session_id: str):
    srt_file = REPORTS_DIR / f"{session_id}.srt"
    if not srt_file.exists():
        raise HTTPException(status_code=404, detail="SRT subtitle file not found")
    return FileResponse(srt_file, media_type="text/plain", filename=f"{session_id}.srt")

# Hardware API Endpoints
@router.get("/hardware/state", response_model=HardwareState)
def get_hardware_state():
    return hardware_adapter.get_state()

@router.post("/hardware/light")
def set_hardware_light(req: HardwareLightRequest):
    hardware_adapter.set_light_level(req.intensity)
    if req.color_temp_k:
        hardware_adapter.set_light_temperature(req.color_temp_k)
    return {"status": "success", "state": hardware_adapter.get_state()}

@router.post("/hardware/tally")
def set_hardware_tally(req: HardwareTallyRequest):
    hardware_adapter.set_recording_indicator(req.active)
    return {"status": "success", "state": hardware_adapter.get_state()}

@router.post("/hardware/tilt")
def set_hardware_tilt(req: HardwareTiltRequest):
    hardware_adapter.adjust_camera_tilt(req.degrees)
    return {"status": "success", "state": hardware_adapter.get_state()}
