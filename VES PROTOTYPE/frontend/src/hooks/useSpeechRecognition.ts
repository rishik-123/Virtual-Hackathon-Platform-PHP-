import { useState, useEffect, useRef, useCallback } from 'react';
import { TranscriptSegment } from '../types';

export function useSpeechRecognition(fillerWordsList: string[] = ['um', 'uh', 'like', 'you know', 'actually', 'basically']) {
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [liveWordCount, setLiveWordCount] = useState(0);
  const [liveFillerCount, setLiveFillerCount] = useState(0);

  const recognitionRef = useRef<any>(null);
  const startTimeRef = useRef<number>(0);
  const segmentIdCounter = useRef<number>(1);

  const startListening = useCallback(() => {
    setSegments([]);
    setInterimText('');
    setLiveWordCount(0);
    setLiveFillerCount(0);
    segmentIdCounter.current = 1;
    startTimeRef.current = Date.now();

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('SpeechRecognition API not available in browser. Audio-timed segment fallback will be active.');
      setIsListening(true);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let currentInterim = '';
        const nowSec = (Date.now() - startTimeRef.current) / 1000;

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            const trimmed = transcript.trim();
            if (trimmed) {
              const startSec = Math.max(0, nowSec - 3.5);
              const endSec = nowSec;

              // Check fillers
              const lower = trimmed.toLowerCase();
              const foundFillers: string[] = [];
              fillerWordsList.forEach((f) => {
                const regex = new RegExp(`\\b${f}\\b`, 'gi');
                const matches = lower.match(regex);
                if (matches) {
                  matches.forEach(() => foundFillers.push(f));
                }
              });

              setLiveFillerCount((prev) => prev + foundFillers.length);
              setLiveWordCount((prev) => prev + trimmed.split(/\s+/).length);

              setSegments((prev) => [
                ...prev,
                {
                  id: segmentIdCounter.current++,
                  start_sec: Number(startSec.toFixed(2)),
                  end_sec: Number(endSec.toFixed(2)),
                  text: trimmed,
                  filler_words: foundFillers,
                },
              ]);
            }
          } else {
            currentInterim += transcript;
          }
        }
        setInterimText(currentInterim);
      };

      recognition.onerror = (e: any) => {
        console.warn('SpeechRecognition error:', e);
      };

      recognition.onend = () => {
        if (isListening) {
          try {
            recognition.start();
          } catch (e) {}
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsListening(true);
    } catch (err) {
      console.error('Failed to start SpeechRecognition:', err);
      setIsListening(true);
    }
  }, [fillerWordsList, isListening]);

  const stopListening = useCallback(() => {
    setIsListening(false);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setInterimText('');
  }, []);

  return {
    isListening,
    interimText,
    segments,
    liveWordCount,
    liveFillerCount,
    startListening,
    stopListening,
  };
}
