from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import json
import logging
import time

from app.core.config import settings, RECORDINGS_DIR, REPORTS_DIR
from app.api.endpoints import router as api_router
from app.cv.pipeline import cv_pipeline
from app.models.session import (
    AudioMetrics, RealtimeAnalysisResult
)
from app.ai.scoring import scoring_engine
from app.ai.coach import ai_coach
from app.hardware.mock_adapter import hardware_adapter

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("vidyastudio.main")

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="AI-Powered Smart Recording Studio for Authors - On-Device Computer Vision & Speech Intelligence"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount local media directories
app.mount("/recordings", StaticFiles(directory=str(RECORDINGS_DIR)), name="recordings")
app.mount("/reports-data", StaticFiles(directory=str(REPORTS_DIR)), name="reports_data")

# Register REST API router
app.include_router(api_router, prefix=settings.API_PREFIX)

@app.websocket("/ws/live-studio")
async def websocket_live_studio(websocket: WebSocket):
    await websocket.accept()
    logger.info("WebSocket client connected to live studio pipeline.")
    
    try:
        while True:
            data_text = await websocket.receive_text()
            payload = json.loads(data_text)
            
            image_b64 = payload.get("image_base64", "")
            audio_dbfs = float(payload.get("audio_dbfs", -50.0))
            
            if not image_b64:
                continue
                
            frame = cv_pipeline.decode_base64_frame(image_b64)
            if frame is None:
                continue
                
            framing, gaze, posture, lighting, background, face_box = cv_pipeline.analyze_frame(frame)
            
            audio = AudioMetrics(
                dbfs=round(audio_dbfs, 1),
                is_silent=audio_dbfs < -48.0,
                is_clipping=audio_dbfs > -1.5,
                score=max(40, min(100, int(100 - abs(-22.0 - audio_dbfs) * 1.6)))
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
            
            # Auto-adjust simulated hardware on lighting triggers
            if lighting.hardware_action:
                hardware_adapter.handle_ai_lighting_event(lighting.lighting_status, lighting.face_brightness)
                
            result = RealtimeAnalysisResult(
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
            
            await websocket.send_text(result.model_dump_json())
            
    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected from live studio.")
    except Exception as e:
        logger.error(f"WebSocket processing error: {e}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
