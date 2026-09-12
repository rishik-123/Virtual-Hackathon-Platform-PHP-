import React from 'react';
import { FramingMetrics, GazeMetrics, PostureMetrics } from '../types';
import { Eye, Compass, MoveHorizontal, MoveVertical, AlertCircle, CheckCircle2 } from 'lucide-react';

interface LiveFramingOverlayProps {
  framing: FramingMetrics | null;
  gaze: GazeMetrics | null;
  posture: PostureMetrics | null;
  showGrid: boolean;
}

export const LiveFramingOverlay: React.FC<LiveFramingOverlayProps> = ({
  framing,
  gaze,
  posture,
  showGrid,
}) => {
  if (!framing) return null;

  // Determine framing status color scheme
  let borderColor = 'border-emerald-500/80 shadow-[0_0_15px_rgba(16,185,129,0.3)]';
  let badgeColor = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
  let statusText = 'Optimal Framing';

  if (!framing.face_detected) {
    borderColor = 'border-rose-500/80 shadow-[0_0_15px_rgba(239,68,68,0.3)]';
    badgeColor = 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    statusText = 'No Presenter Detected';
  } else if (framing.status === 'TOO_LEFT') {
    borderColor = 'border-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.3)]';
    badgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    statusText = 'Move Slightly Right →';
  } else if (framing.status === 'TOO_RIGHT') {
    borderColor = 'border-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.3)]';
    badgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    statusText = '← Move Slightly Left';
  } else if (framing.status === 'TOO_FAR') {
    borderColor = 'border-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.3)]';
    badgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    statusText = 'Move Closer to Camera';
  } else if (framing.status === 'TOO_CLOSE') {
    borderColor = 'border-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.3)]';
    badgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    statusText = 'Step Back Slightly';
  } else if (framing.status === 'TOO_LOW' || framing.status === 'TOO_HIGH') {
    borderColor = 'border-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.3)]';
    badgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    statusText = framing.status === 'TOO_LOW' ? 'Raise Seat / Tilt Camera Down' : 'Lower Seat / Tilt Camera Up';
  }

  // Sweetspot center coordinates calculated from offsets
  const boxWidthPct = 34;
  const boxHeightPct = 48;
  const leftPct = 50 - boxWidthPct / 2 + (framing.center_x_offset || 0) * 40;
  const topPct = 40 - boxHeightPct / 2 + (framing.center_y_offset || 0) * 30;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
      {/* 3x3 Rule-of-Thirds Grid */}
      {showGrid && (
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-30">
          <div className="border-r border-b border-indigo-400/40" />
          <div className="border-r border-b border-indigo-400/40" />
          <div className="border-b border-indigo-400/40" />
          <div className="border-r border-b border-indigo-400/40" />
          <div className="border-r border-b border-indigo-400/40" />
          <div className="border-b border-indigo-400/40" />
          <div className="border-r border-indigo-400/40" />
          <div className="border-r border-indigo-400/40" />
          <div />
        </div>
      )}

      {/* Target Framing Sweetspot Box */}
      <div
        className={`absolute rounded-2xl border-2 transition-all duration-300 ${borderColor}`}
        style={{
          width: `${boxWidthPct}%`,
          height: `${boxHeightPct}%`,
          left: `${Math.max(5, Math.min(65, leftPct))}%`,
          top: `${Math.max(5, Math.min(48, topPct))}%`,
        }}
      >
        {/* Corner guide brackets */}
        <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-white rounded-tl" />
        <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-white rounded-tr" />
        <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-white rounded-bl" />
        <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-white rounded-br" />

        {/* Center Crosshair */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center opacity-60">
          <div className="w-full h-0.5 bg-white/70" />
          <div className="h-full w-0.5 bg-white/70 absolute" />
        </div>

        {/* Top Floating Badge */}
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <div className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 border backdrop-blur-md ${badgeColor}`}>
            {framing.status === 'OPTIMAL' ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5" />
            )}
            <span>{statusText}</span>
          </div>
        </div>
      </div>

      {/* Live Eye Contact / Gaze Indicator (Top Right of Camera) */}
      {gaze && (
        <div className="absolute top-4 right-4 flex flex-col items-end gap-1.5 pointer-events-auto">
          <div className={`px-3 py-1.5 rounded-xl border backdrop-blur-md text-xs font-semibold flex items-center gap-2 shadow-md ${
            gaze.estimated_gaze === 'GOOD' 
              ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300' 
              : gaze.estimated_gaze === 'FAIR'
              ? 'bg-indigo-950/70 border-indigo-500/40 text-indigo-300'
              : 'bg-amber-950/70 border-amber-500/40 text-amber-300'
          }`}>
            <Eye className="w-4 h-4 animate-pulse" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-mono">Camera Gaze</div>
              <div>{gaze.estimated_gaze === 'GOOD' ? 'Direct Eye Contact' : gaze.estimated_gaze === 'FAIR' ? 'Good Gaze' : 'Look Up at Lens'}</div>
            </div>
          </div>
        </div>
      )}

      {/* Posture & Alignment Indicator (Bottom Left of Camera) */}
      {posture && (
        <div className="absolute bottom-4 left-4 pointer-events-auto">
          <div className="px-3 py-1.5 rounded-xl bg-studio-900/80 border border-studio-700/60 backdrop-blur-md text-xs flex items-center gap-2">
            <Compass className="w-4 h-4 text-indigo-400" />
            <div>
              <span className="text-slate-400 text-[10px] block font-mono">POSTURE ALIGNMENT</span>
              <span className="font-semibold text-slate-200">
                {posture.posture_status === 'GOOD' ? 'Level & Upright' : posture.feedback}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
