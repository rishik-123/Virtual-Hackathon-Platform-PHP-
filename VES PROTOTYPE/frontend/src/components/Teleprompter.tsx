import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Type, Gauge, X, FileText } from 'lucide-react';

interface TeleprompterProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Teleprompter: React.FC<TeleprompterProps> = ({ isOpen, onClose }) => {
  const [script, setScript] = useState<string>(
    "Welcome readers and learners to this introductory session on Advanced System Architecture.\n\n" +
    "Today, we will cover the core principles of building resilient, scalable, and secure distributed applications.\n\n" +
    "As authors and educators, our primary goal is to present complex ideas with absolute clarity, engaging eye contact, and structured pacing.\n\n" +
    "Let's dive right into Chapter 1: The Foundations of Microservices."
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(2); // 1 - 5
  const [fontSize, setFontSize] = useState(20); // 16 - 32px
  const [isEditing, setIsEditing] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let animId: number;
    const scrollStep = () => {
      if (isPlaying && scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop += scrollSpeed * 0.5;
        // If reached end, pause
        if (
          scrollContainerRef.current.scrollTop + scrollContainerRef.current.clientHeight >=
          scrollContainerRef.current.scrollHeight
        ) {
          setIsPlaying(false);
        }
      }
      animId = requestAnimationFrame(scrollStep);
    };

    if (isPlaying) {
      animId = requestAnimationFrame(scrollStep);
    }

    return () => cancelAnimationFrame(animId);
  }, [isPlaying, scrollSpeed]);

  const resetScroll = () => {
    setIsPlaying(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="absolute top-4 left-4 right-4 sm:right-auto sm:w-[480px] bg-studio-950/90 border border-indigo-500/30 rounded-2xl shadow-2xl backdrop-blur-xl z-30 p-4 transition-all animate-in fade-in slide-in-from-top-4">
      {/* Header & Controls */}
      <div className="flex items-center justify-between pb-3 border-b border-studio-800">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
            STUDIO TELEPROMPTER
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-2 py-1 rounded-lg text-[10px] font-semibold bg-studio-800 text-slate-300 hover:text-white border border-studio-700"
          >
            {isEditing ? 'Done Editing' : 'Edit Script'}
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-studio-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Script Viewport */}
      <div
        ref={scrollContainerRef}
        className="h-44 overflow-y-auto my-3 p-3 bg-studio-900/60 rounded-xl border border-studio-800/80 select-none scroll-smooth relative"
      >
        {/* Eye Level Marker Line */}
        <div className="sticky top-12 left-0 right-0 h-0.5 bg-indigo-500/30 pointer-events-none z-10 flex items-center justify-end pr-2">
          <span className="text-[9px] font-mono text-indigo-400/80 bg-studio-950/90 px-1 rounded">EYE LEVEL</span>
        </div>

        {isEditing ? (
          <textarea
            value={script}
            onChange={(e) => setScript(e.target.value)}
            className="w-full h-full bg-transparent text-slate-100 resize-none outline-none font-sans text-sm leading-relaxed"
            rows={6}
          />
        ) : (
          <div
            style={{ fontSize: `${fontSize}px` }}
            className="font-medium text-slate-100 leading-relaxed whitespace-pre-line py-6 text-center"
          >
            {script}
          </div>
        )}
      </div>

      {/* Playback Controls & Settings */}
      <div className="flex items-center justify-between pt-2 border-t border-studio-800 text-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold shadow-md transition-all ${
              isPlaying
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                : 'bg-brand-primary text-white hover:bg-brand-hover shadow-brand-glow'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Start Scroll'}
          </button>
          <button
            onClick={resetScroll}
            className="p-1.5 rounded-xl bg-studio-800 text-slate-300 hover:text-white border border-studio-700"
            title="Reset to Top"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Speed & Size Sliders */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="range"
              min="1"
              max="5"
              value={scrollSpeed}
              onChange={(e) => setScrollSpeed(Number(e.target.value))}
              className="w-16 accent-brand-primary cursor-pointer"
              title={`Speed: ${scrollSpeed}x`}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="range"
              min="16"
              max="28"
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-14 accent-brand-primary cursor-pointer"
              title={`Font Size: ${fontSize}px`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
