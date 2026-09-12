import re
import math
from typing import List, Dict, Any, Tuple
from app.models.session import (
    TranscriptSegment, FillerWordStats, SpeakingPaceStats, SilenceEvent
)
from app.core.config import settings
import logging

logger = logging.getLogger("vidyastudio.audio.transcriber")

class SpeechIntelligenceEngine:
    """
    Analyzes speech transcripts, audio timestamps, filler words, 
    speaking pace (WPM), silence intervals, and generates SRT captions.
    """
    def __init__(self, filler_word_list: List[str] = None):
        self.filler_words = [w.lower() for w in (filler_word_list or settings.DEFAULT_FILLER_WORDS)]

    def analyze_transcript(
        self, 
        segments: List[Dict[str, Any]], 
        total_duration_sec: float
    ) -> Tuple[List[TranscriptSegment], FillerWordStats, SpeakingPaceStats, List[SilenceEvent], str]:
        
        parsed_segments: List[TranscriptSegment] = []
        all_words: List[str] = []
        detected_fillers: Dict[str, int] = {}
        total_filler_count = 0
        
        # Sort segments by start time
        sorted_segs = sorted(segments, key=lambda s: s.get("start_sec", 0.0))
        
        full_text_parts = []
        for idx, seg in enumerate(sorted_segs):
            text = seg.get("text", "").strip()
            if not text:
                continue
            full_text_parts.append(text)
            
            start_sec = float(seg.get("start_sec", 0.0))
            end_sec = float(seg.get("end_sec", start_sec + 2.0))
            
            # Tokenize words for filler detection
            clean_text = re.sub(r'[^\w\s]', '', text.lower())
            words = clean_text.split()
            all_words.extend(words)
            
            seg_fillers = []
            # Check single word and multi-word filler phrases
            lower_text = text.lower()
            for filler in self.filler_words:
                pattern = r'\b' + re.escape(filler) + r'\b'
                matches = re.findall(pattern, lower_text)
                if matches:
                    count = len(matches)
                    detected_fillers[filler] = detected_fillers.get(filler, 0) + count
                    total_filler_count += count
                    seg_fillers.extend([filler] * count)
                    
            parsed_segments.append(TranscriptSegment(
                id=idx + 1,
                start_sec=round(start_sec, 2),
                end_sec=round(end_sec, 2),
                text=text,
                filler_words=seg_fillers
            ))
            
        full_transcript_text = " ".join(full_text_parts)
        total_words = len(all_words)
        
        # Calculate Filler Stats
        filler_rate = round((total_filler_count / max(1, total_words)) * 100.0, 1)
        # Sort frequent fillers by frequency
        sorted_fillers = dict(sorted(detected_fillers.items(), key=lambda item: item[1], reverse=True))
        
        filler_stats = FillerWordStats(
            total_words=total_words,
            filler_count=total_filler_count,
            filler_rate_percent=filler_rate,
            frequent_fillers=sorted_fillers
        )
        
        # Calculate Silence Gaps between segments (> settings.MIN_SILENCE_DURATION_SEC)
        silence_events: List[SilenceEvent] = []
        speaking_duration = 0.0
        
        last_end = 0.0
        for seg in parsed_segments:
            gap = seg.start_sec - last_end
            if gap >= settings.MIN_SILENCE_DURATION_SEC:
                m1, s1 = divmod(int(last_end), 60)
                m2, s2 = divmod(int(seg.start_sec), 60)
                interval_str = f"{m1:02d}:{s1:02d} - {m2:02d}:{s2:02d}"
                silence_events.append(SilenceEvent(
                    start_sec=round(last_end, 2),
                    end_sec=round(seg.start_sec, 2),
                    duration_sec=round(gap, 2),
                    formatted_interval=interval_str
                ))
            speaking_duration += (seg.end_sec - seg.start_sec)
            last_end = max(last_end, seg.end_sec)
            
        # Check trailing silence
        if total_duration_sec > last_end + settings.MIN_SILENCE_DURATION_SEC:
            gap = total_duration_sec - last_end
            m1, s1 = divmod(int(last_end), 60)
            m2, s2 = divmod(int(total_duration_sec), 60)
            silence_events.append(SilenceEvent(
                start_sec=round(last_end, 2),
                end_sec=round(total_duration_sec, 2),
                duration_sec=round(gap, 2),
                formatted_interval=f"{m1:02d}:{s1:02d} - {m2:02d}:{s2:02d}"
            ))
            
        # Calculate WPM (Words Per Minute)
        effective_duration_min = max(0.1, total_duration_sec / 60.0)
        wpm = int(round(total_words / effective_duration_min))
        
        if wpm < settings.OPTIMAL_MIN_WPM:
            classification = "Slow"
        elif wpm > settings.OPTIMAL_MAX_WPM:
            classification = "Fast"
        else:
            classification = "Optimal"
            
        speaking_pace = SpeakingPaceStats(
            wpm=wpm,
            classification=classification,
            total_duration_sec=round(total_duration_sec, 1),
            speaking_duration_sec=round(speaking_duration, 1)
        )
        
        return parsed_segments, filler_stats, speaking_pace, silence_events, full_transcript_text

    def export_srt(self, segments: List[TranscriptSegment]) -> str:
        """Generates standard SubRip (.srt) caption file content."""
        srt_lines = []
        for seg in segments:
            start_str = self._format_srt_timestamp(seg.start_sec)
            end_str = self._format_srt_timestamp(seg.end_sec)
            srt_lines.append(f"{seg.id}")
            srt_lines.append(f"{start_str} --> {end_str}")
            srt_lines.append(f"{seg.text}\n")
        return "\n".join(srt_lines)

    def _format_srt_timestamp(self, seconds: float) -> str:
        millis = int((seconds - int(seconds)) * 1000)
        mins, secs = divmod(int(seconds), 60)
        hrs, mins = divmod(mins, 60)
        return f"{hrs:02d}:{mins:02d}:{secs:02d},{millis:03d}"

speech_intelligence = SpeechIntelligenceEngine()
