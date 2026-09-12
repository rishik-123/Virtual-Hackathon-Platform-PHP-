import sqlite3
import json
import os
from pathlib import Path
from typing import List, Optional, Dict, Any
from datetime import datetime
from app.core.config import settings, DATA_DIR, RECORDINGS_DIR, REPORTS_DIR
from app.models.session import (
    PostRecordingReport, TimelineEvent, TranscriptSegment, FillerWordStats, 
    SpeakingPaceStats, SilenceEvent
)
from app.audio.speech_transcriber import speech_intelligence

DB_PATH = DATA_DIR / "vidyastudio.db"

class SessionService:
    """
    Manages SQLite database persistence for recording sessions, reports, 
    and media metadata.
    """
    def __init__(self):
        self._init_db()

    def _init_db(self):
        with sqlite3.connect(DB_PATH) as conn:
            cursor = conn.cursor()
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS sessions (
                    id TEXT PRIMARY KEY,
                    created_at TEXT,
                    duration_sec REAL,
                    video_filename TEXT,
                    overall_score INTEGER,
                    video_score INTEGER,
                    audio_score INTEGER,
                    presentation_score INTEGER,
                    report_json TEXT
                )
            """)
            conn.commit()

    def create_report(
        self,
        session_id: str,
        duration_sec: float,
        video_filename: Optional[str],
        timeline_events: List[Dict[str, Any]],
        transcript_raw: List[Dict[str, Any]],
        avg_metrics: Dict[str, float]
    ) -> PostRecordingReport:
        
        # Analyze speech transcript, silence, filler words, WPM
        (
            parsed_segments, 
            filler_stats, 
            speaking_pace, 
            silence_events, 
            full_text
        ) = speech_intelligence.analyze_transcript(transcript_raw, duration_sec)
        
        # Sub-scores
        framing_score = int(avg_metrics.get("framing", 90))
        lighting_score = int(avg_metrics.get("lighting", 85))
        gaze_score = int(avg_metrics.get("gaze", 85))
        posture_score = int(avg_metrics.get("posture", 88))
        background_score = int(avg_metrics.get("background", 88))
        audio_score = int(avg_metrics.get("audio", 88))
        
        # Presentation score calculation
        # Deduct if high filler rate or too fast/slow
        pres_penalty = min(30, int(filler_stats.filler_rate_percent * 2.5))
        if speaking_pace.classification != "Optimal":
            pres_penalty += 10
        if len(silence_events) > 3:
            pres_penalty += 8
        presentation_score = max(50, 100 - pres_penalty)
        
        video_score = int((framing_score * 0.4) + (lighting_score * 0.3) + (gaze_score * 0.15) + (posture_score * 0.15))
        overall_score = int((video_score * 0.4) + (audio_score * 0.3) + (presentation_score * 0.3))
        
        # Build Timeline Objects
        timeline: List[TimelineEvent] = []
        for ev in timeline_events:
            ts = float(ev.get("timestamp_sec", 0.0))
            m, s = divmod(int(ts), 60)
            timeline.append(TimelineEvent(
                timestamp_sec=round(ts, 1),
                timestamp_formatted=f"{m:02d}:{s:02d}",
                category=ev.get("category", "STUDIO"),
                severity=ev.get("severity", "INFO"),
                title=ev.get("title", "Studio Event"),
                description=ev.get("description", "")
            ))
            
        # Add Silence & Filler markers to Timeline
        for sil in silence_events:
            timeline.append(TimelineEvent(
                timestamp_sec=sil.start_sec,
                timestamp_formatted=sil.formatted_interval.split(" - ")[0],
                category="PAUSE",
                severity="WARNING" if sil.duration_sec > 3.0 else "INFO",
                title="Long Pause Detected",
                description=f"Silent interval lasting {sil.duration_sec:.1f} seconds."
            ))
            
        timeline = sorted(timeline, key=lambda t: t.timestamp_sec)
        
        # Formulate AI Summary Recommendations
        what_went_well = []
        what_to_improve = []
        recommendations = []
        
        if framing_score >= 85:
            what_went_well.append("Maintained consistent professional camera framing throughout.")
        else:
            what_to_improve.append("Work on staying centered in the rule-of-thirds camera grid.")
            recommendations.append("Position your webcam at eye-level to maintain standard 40% vertical composition.")
            
        if lighting_score >= 80:
            what_went_well.append("Face illumination remained clear with minimal shadow falloff.")
        else:
            what_to_improve.append("Lighting experienced noticeable underexposure or asymmetry.")
            recommendations.append("Place a diffused key light directly behind your screen.")
            
        if filler_stats.filler_rate_percent < 3.0:
            what_went_well.append(f"Clean speech articulation with low filler word frequency ({filler_stats.filler_rate_percent}%).")
        else:
            what_to_improve.append(f"Elevated filler word usage detected ({filler_stats.filler_count} instances, {filler_stats.filler_rate_percent}% rate).")
            top_fillers_str = ", ".join([f"'{k}' ({v})" for k, v in list(filler_stats.frequent_fillers.items())[:3]])
            recommendations.append(f"Be mindful of frequent crutch words: {top_fillers_str}. Replace them with purposeful pauses.")
            
        if speaking_pace.classification == "Optimal":
            what_went_well.append(f"Optimal delivery tempo maintained at {speaking_pace.wpm} Words Per Minute.")
        elif speaking_pace.classification == "Fast":
            what_to_improve.append(f"Speaking tempo was rapid ({speaking_pace.wpm} WPM).")
            recommendations.append("Pace your explanations slightly slower to enhance listener retention.")
        else:
            what_to_improve.append(f"Speaking tempo was deliberate/slow ({speaking_pace.wpm} WPM).")
            recommendations.append("Increase dynamic vocal inflection to keep the audience energized.")
            
        if not what_went_well:
            what_went_well.append("Session completed and recorded cleanly with synchronized audio-video.")
        if not recommendations:
            recommendations.append("Your setup and presentation are in the top tier of author recordings!")
            
        pres_summary = (
            f"The author delivered a {int(duration_sec // 60)}m {int(duration_sec % 60)}s presentation at "
            f"{speaking_pace.wpm} WPM ({speaking_pace.classification}). Overall studio score achieved {overall_score}/100 "
            f"with {filler_stats.filler_count} detected filler instances."
        )
        
        report = PostRecordingReport(
            session_id=session_id,
            duration_sec=round(duration_sec, 1),
            video_filename=video_filename,
            overall_score=overall_score,
            video_score=video_score,
            audio_score=audio_score,
            presentation_score=presentation_score,
            framing_score=framing_score,
            lighting_score=lighting_score,
            gaze_score=gaze_score,
            posture_score=posture_score,
            background_score=background_score,
            speaking_pace=speaking_pace,
            filler_stats=filler_stats,
            silence_events=silence_events,
            timeline=timeline,
            transcript=parsed_segments,
            full_transcript_text=full_text,
            summary_what_went_well=what_went_well,
            summary_what_to_improve=what_to_improve,
            actionable_recommendations=recommendations,
            presentation_summary=pres_summary
        )
        
        # Save JSON report to disk
        report_file = REPORTS_DIR / f"{session_id}.json"
        with open(report_file, "w", encoding="utf-8") as f:
            f.write(report.model_dump_json(indent=2))
            
        # Save SRT captions to disk
        srt_content = speech_intelligence.export_srt(parsed_segments)
        srt_file = REPORTS_DIR / f"{session_id}.srt"
        with open(srt_file, "w", encoding="utf-8") as f:
            f.write(srt_content)
            
        # Save to SQLite
        with sqlite3.connect(DB_PATH) as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT OR REPLACE INTO sessions 
                (id, created_at, duration_sec, video_filename, overall_score, video_score, audio_score, presentation_score, report_json)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                report.session_id,
                report.created_at,
                report.duration_sec,
                report.video_filename,
                report.overall_score,
                report.video_score,
                report.audio_score,
                report.presentation_score,
                report.model_dump_json()
            ))
            conn.commit()
            
        return report

    def get_report(self, session_id: str) -> Optional[PostRecordingReport]:
        with sqlite3.connect(DB_PATH) as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT report_json FROM sessions WHERE id = ?", (session_id,))
            row = cursor.fetchone()
            if row and row[0]:
                return PostRecordingReport.model_validate_json(row[0])
        return None

    def list_sessions(self) -> List[Dict[str, Any]]:
        with sqlite3.connect(DB_PATH) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute("""
                SELECT id, created_at, duration_sec, video_filename, 
                       overall_score, video_score, audio_score, presentation_score 
                FROM sessions 
                ORDER BY created_at DESC
            """)
            rows = cursor.fetchall()
            return [dict(row) for row in rows]

session_service = SessionService()
