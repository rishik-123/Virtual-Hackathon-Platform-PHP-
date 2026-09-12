import { useState, useEffect, useRef, useCallback } from 'react';
import { RealtimeAnalysisResult } from '../types';
import { studioApi } from '../services/api';

export function useStudioCamera() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTimeSec, setRecordingTimeSec] = useState(0);
  const [audioDbfs, setAudioDbfs] = useState(-60);
  const [liveMetrics, setLiveMetrics] = useState<RealtimeAnalysisResult | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const intervalAnalysisRef = useRef<any>(null);
  const timerIntervalRef = useRef<any>(null);

  // Initialize camera and mic
  const startCamera = useCallback(async (deviceId?: string, micId?: string) => {
    try {
      setPermissionError(null);
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: deviceId ? { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } } : { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: micId ? { deviceId: { exact: micId }, echoCancellation: true, noiseSuppression: true } : { echoCancellation: true, noiseSuppression: true }
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      setIsReady(true);

      // Setup Web Audio Analyser
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(mediaStream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        analyserRef.current = analyser;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateAudio = () => {
          if (analyserRef.current) {
            analyserRef.current.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const avg = sum / dataArray.length;
            // Map avg (0-255) to dBFS (-60 to 0)
            const db = avg > 0 ? -60 + (avg / 255) * 60 : -60;
            setAudioDbfs(Math.round(db));
          }
          animFrameRef.current = requestAnimationFrame(updateAudio);
        };
        updateAudio();
      } catch (err) {
        console.warn('AudioContext setup warning:', err);
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setPermissionError(err.message || 'Webcam or Microphone permission denied');
      setIsReady(false);
    }
  }, [stream]);

  // Frame capture loop for AI backend analysis
  useEffect(() => {
    if (!isReady) return;

    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas');
    }

    const captureAndAnalyze = async () => {
      if (!videoRef.current || videoRef.current.readyState < 2) return;

      const video = videoRef.current;
      const canvas = canvasRef.current!;
      canvas.width = 480;
      canvas.height = 270;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64Image = canvas.toDataURL('image/jpeg', 0.65);

      try {
        const result = await studioApi.analyzeFrame(base64Image, audioDbfs);
        setLiveMetrics(result);
      } catch (e) {
        // Silent fallback for transient network blip
      }
    };

    intervalAnalysisRef.current = setInterval(captureAndAnalyze, 500); // 2 analysis frames per second

    return () => {
      if (intervalAnalysisRef.current) clearInterval(intervalAnalysisRef.current);
    };
  }, [isReady, audioDbfs]);

  // Start actual video recording
  const startRecording = useCallback(() => {
    if (!stream) return;
    recordedChunksRef.current = [];
    setRecordedBlob(null);

    const options = { mimeType: 'video/webm;codecs=vp8,opus' };
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, options);
    } catch (e) {
      recorder = new MediaRecorder(stream);
    }

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        recordedChunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      setRecordedBlob(blob);
    };

    recorder.start(500);
    mediaRecorderRef.current = recorder;
    setIsRecording(true);
    setIsPaused(false);
    setRecordingTimeSec(0);

    // Notify hardware tally indicator
    studioApi.setHardwareTally(true).catch(() => {});

    timerIntervalRef.current = setInterval(() => {
      setRecordingTimeSec((prev) => prev + 1);
    }, 1000);
  }, [stream]);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording && !isPaused) {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
  }, [isRecording, isPaused]);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording && isPaused) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      timerIntervalRef.current = setInterval(() => {
        setRecordingTimeSec((prev) => prev + 1);
      }, 1000);
    }
  }, [isRecording, isPaused]);

  const stopRecording = useCallback((): Promise<Blob | null> => {
    return new Promise((resolve) => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      studioApi.setHardwareTally(false).catch(() => {});

      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.onstop = () => {
          const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
          setRecordedBlob(blob);
          setIsRecording(false);
          setIsPaused(false);
          resolve(blob);
        };
        mediaRecorderRef.current.stop();
      } else {
        setIsRecording(false);
        setIsPaused(false);
        resolve(recordedBlob);
      }
    });
  }, [isRecording, recordedBlob]);

  const retakeRecording = useCallback(() => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    recordedChunksRef.current = [];
    setRecordedBlob(null);
    setIsRecording(false);
    setIsPaused(false);
    setRecordingTimeSec(0);
    studioApi.setHardwareTally(false).catch(() => {});
  }, [isRecording]);

  // Clean up tracks on unmount
  useEffect(() => {
    return () => {
      if (stream) stream.getTracks().forEach((track) => track.stop());
      if (audioContextRef.current) audioContextRef.current.close().catch(() => {});
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (intervalAnalysisRef.current) clearInterval(intervalAnalysisRef.current);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  return {
    videoRef,
    stream,
    isReady,
    permissionError,
    isRecording,
    isPaused,
    recordingTimeSec,
    audioDbfs,
    liveMetrics,
    recordedBlob,
    startCamera,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    retakeRecording,
  };
}
