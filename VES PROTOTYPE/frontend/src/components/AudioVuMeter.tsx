import React from 'react';
import { Mic, MicOff, Volume2, AlertTriangle } from 'lucide-react';
import { AudioMetrics } from '../types';

interface AudioVuMeterProps {
  dbfs: number;
  audioMetrics?: AudioMetrics | null;
  isMuted?: boolean;
}

export const AudioVuMeter: React.FC<AudioVuMeterProps> = ({ dbfs, audioMetrics, isMuted }) => {
  // Normalize dbfs (-60 to 0) to percentage 0 - 100
  const clampedDbfs = Math.max(-60, Math.min(0, dbfs));
  const fillPercent = ((clampedDbfs + 60) / 60) * 100;

  const isClipping = audioMetrics?.is_clipping || clampedDbfs > -2;
  const isOptimal = clampedDbfs >= -32 && clampedDbfs <= -8;

  // Generate 16 LED meter segments
  const totalSegments = 16;
  const activeSegments = Math.round((fillPercent / 100) * totalSegments);

  return (
    <div className="bg-studio-900/90 border border-studio-700/60 rounded-xl p-3 backdrop-blur-md">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {isMuted ? (
            <MicOff className="w-4 h-4 text-rose-400" />
          ) : (
            <Mic className={`w-4 h-4 ${isClipping ? 'text-rose-500 animate-bounce' : isOptimal ? 'text-emerald-400' : 'text-indigo-400'}`} />
          )}
          <span className="text-xs font-semibold tracking-wide text-slate-200">MIC LEVEL</span>
        </div>

        <div className="flex items-center gap-2">
          {isClipping && (
            <span className="flex items-center gap-1 text-[10px] font-bold text-rose-400 bg-rose-950/60 px-1.5 py-0.5 rounded border border-rose-500/40">
              <AlertTriangle className="w-3 h-3" /> CLIP
            </span>
          )}
          <span className="text-xs font-mono font-medium text-slate-400">
            {clampedDbfs.toFixed(0)} dBFS
          </span>
        </div>
      </div>

      {/* Segmented LED Bar */}
      <div className="grid grid-cols-16 gap-1 h-3 bg-studio-950/80 p-1 rounded-lg border border-studio-800">
        {Array.from({ length: totalSegments }).map((_, idx) => {
          const isActive = idx < activeSegments;
          // Colors: Green for lower 10, Amber for 11-13, Red for 14-16
          let activeColor = 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]';
          if (idx >= 13) {
            activeColor = 'bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]';
          } else if (idx >= 10) {
            activeColor = 'bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.7)]';
          }

          return (
            <div
              key={idx}
              className={`h-full rounded-sm transition-all duration-75 ${
                isActive ? activeColor : 'bg-studio-800/40'
              }`}
            />
          );
        })}
      </div>

      {/* Bottom Sub-Labels */}
      <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1 px-0.5">
        <span>-60dB</span>
        <span className="text-emerald-500/80 font-semibold">OPTIMAL (-24dB)</span>
        <span className="text-rose-400">0dB</span>
      </div>
    </div>
  );
};
