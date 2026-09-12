import React from 'react';
import { Bot, Sparkles, AlertTriangle, CheckCircle, Info, Flame } from 'lucide-react';
import { RealtimeAnalysisResult } from '../types';

interface LiveAICoachCardProps {
  metrics: RealtimeAnalysisResult | null;
}

export const LiveAICoachCard: React.FC<LiveAICoachCardProps> = ({ metrics }) => {
  const tip = metrics?.coach_tip || "Initializing VidyāStudio AI production assistant...";
  const severity = metrics?.coach_severity || "INFO";

  let badgeBg = "bg-indigo-500/20 text-indigo-300 border-indigo-500/30";
  let icon = <Bot className="w-5 h-5 text-indigo-400" />;
  let borderHighlight = "border-studio-700/60";

  if (severity === "ALERT") {
    badgeBg = "bg-rose-500/20 text-rose-300 border-rose-500/40";
    icon = <AlertTriangle className="w-5 h-5 text-rose-400 animate-pulse" />;
    borderHighlight = "border-rose-500/40 shadow-[0_0_20px_rgba(239,68,68,0.15)]";
  } else if (severity === "WARNING") {
    badgeBg = "bg-amber-500/20 text-amber-300 border-amber-500/40";
    icon = <Flame className="w-5 h-5 text-amber-400" />;
    borderHighlight = "border-amber-500/40 shadow-[0_0_20px_rgba(245,158,11,0.15)]";
  } else if (severity === "SUCCESS") {
    badgeBg = "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
    icon = <CheckCircle className="w-5 h-5 text-emerald-400" />;
    borderHighlight = "border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.15)]";
  }

  return (
    <div className={`bg-gradient-to-b from-studio-900 via-studio-850 to-studio-900 border rounded-2xl p-4 transition-all duration-300 ${borderHighlight}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-studio-800 border border-studio-700/60 shadow-inner">
            {icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white tracking-tight">AI PRODUCTION COACH</h3>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-primary"></span>
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Continuous On-Device Studio Analysis</p>
          </div>
        </div>

        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border ${badgeBg}`}>
          {severity}
        </span>
      </div>

      {/* Main Guidance Message */}
      <div className="bg-studio-950/70 border border-studio-800/80 rounded-xl p-3.5 mt-2">
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
          {tip}
        </p>
      </div>

      {/* Real-time Sub-tips */}
      <div className="grid grid-cols-2 gap-2 mt-3 pt-2 border-t border-studio-800/60">
        <div className="bg-studio-950/40 rounded-lg p-2 border border-studio-800/40">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Framing Status</span>
          <span className="text-xs font-semibold text-slate-200">
            {metrics?.framing?.status || 'Analyzing...'}
          </span>
        </div>
        <div className="bg-studio-950/40 rounded-lg p-2 border border-studio-800/40">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Lighting Level</span>
          <span className="text-xs font-semibold text-slate-200">
            {metrics?.lighting?.lighting_status || 'Analyzing...'}
          </span>
        </div>
      </div>
    </div>
  );
};
