import numpy as np
import math
from app.models.session import AudioMetrics
from app.core.config import settings

class AudioSignalAnalyzer:
    """
    Analyzes live audio chunks (PCM / Float32 / Int16) to compute:
    - Root Mean Square (RMS) energy
    - Decibels relative to Full Scale (dBFS)
    - Signal Clipping
    - Background noise floor estimation
    - Voice Activity Detection (VAD)
    """
    def __init__(self):
        self.noise_floor_history = []

    def analyze_pcm(self, pcm_samples: np.ndarray, sample_rate: int = 16000) -> AudioMetrics:
        if pcm_samples is None or len(pcm_samples) == 0:
            return AudioMetrics(
                dbfs=-70.0,
                rms=0.0,
                is_silent=True,
                is_clipping=False,
                voice_detected=False,
                audio_status="SILENT",
                score=50,
                feedback="No microphone signal detected."
            )
            
        # Normalize float32 samples to [-1.0, 1.0] if in int16
        if pcm_samples.dtype == np.int16:
            samples = pcm_samples.astype(np.float32) / 32768.0
        else:
            samples = pcm_samples.astype(np.float32)
            
        # RMS Energy
        rms = float(np.sqrt(np.mean(np.square(samples))))
        
        # dBFS calculation (avoid log(0))
        if rms > 1e-7:
            dbfs = 20.0 * math.log10(rms)
        else:
            dbfs = -90.0
            
        # Clipping detection (samples near 1.0 or -1.0)
        peak = float(np.max(np.abs(samples)))
        is_clipping = peak >= 0.98 or dbfs > settings.CLIPPING_THRESHOLD_DBFS
        
        # Voice Activity vs Silence
        is_silent = dbfs < -48.0
        voice_detected = not is_silent and not is_clipping
        
        # Dynamic Noise Floor Estimate
        if is_silent:
            self.noise_floor_history.append(dbfs)
            if len(self.noise_floor_history) > 30:
                self.noise_floor_history.pop(0)
        noise_floor_dbfs = float(np.mean(self.noise_floor_history)) if self.noise_floor_history else -55.0
        
        # Audio Status & Score
        status = "OPTIMAL"
        score = 92
        feedback = "Microphone level is clear and balanced."
        
        if is_clipping:
            status = "CLIPPING"
            score = 60
            feedback = "Audio is clipping! Lower microphone input volume or step back from mic."
        elif dbfs < settings.OPTIMAL_MIN_DBFS:
            status = "TOO_QUIET"
            score = 72
            feedback = "Microphone volume is slightly low. Speak closer to the microphone."
        elif dbfs > settings.OPTIMAL_MAX_DBFS:
            status = "TOO_LOUD"
            score = 80
            feedback = "Microphone volume is high. Speak slightly softer to avoid distortion."
        elif noise_floor_dbfs > settings.NOISE_FLOOR_MAX_DBFS:
            status = "HIGH_NOISE"
            score = 75
            feedback = "Ambient room noise detected. Reduce background fans/AC or move to a quieter space."
            
        return AudioMetrics(
            dbfs=round(float(dbfs), 1),
            rms=round(float(rms), 4),
            is_silent=is_silent,
            is_clipping=is_clipping,
            voice_detected=voice_detected,
            noise_level_dbfs=round(float(noise_floor_dbfs), 1),
            audio_status=status,
            score=score,
            feedback=feedback
        )

audio_analyzer = AudioSignalAnalyzer()
