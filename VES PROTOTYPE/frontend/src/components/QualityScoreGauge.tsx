import React from 'react';
import { RealtimeAnalysisResult } from '../types';
import { Shield, Camera, Sun, Mic, Eye, Compass, Image } from 'lucide-react';

interface QualityScoreGaugeProps {
  metrics: RealtimeAnalysisResult | null;
}

export const QualityScoreGauge: React.FC<QualityScoreGaugeProps> = ({ metrics }) => {
  const overallScore = metrics?.overall_quality_score ?? 88;

  // Determine score color
  let scoreGradient = 'from-emerald-400 to-teal-500';
  let scoreText = 'text-emerald-400';
  let ringStroke = 'stroke-emerald-500';
  let qualityLabel = 'Excellent Studio Quality';

  if (overallScore < 60) {
    scoreGradient = 'from-rose-500 to-red-600';
    scoreText = 'text-rose-400';
    ringStroke = 'stroke-rose-500';
    qualityLabel = 'Needs Adjustment';
  } else if (overallScore < 80) {
    scoreGradient = 'from-amber-400 to-yellow-500';
    scoreText = 'text-amber-400';
    ringStroke = 'stroke-amber-400';
    qualityLabel = 'Good Readiness';
  }

  const breakdown = [
    { label: 'Framing', score: metrics?.framing?.score ?? 90, icon: Camera, weight: '25%' },
    { label: 'Lighting', score: metrics?.lighting?.score ?? 85, icon: Sun, weight: '20%' },
    { label: 'Audio', score: metrics?.audio?.score ?? 88, icon: Mic, weight: '20%' },
    { label: 'Eye Contact', score: metrics?.gaze?.score ?? 85, icon: Eye, weight: '15%' },
    { label: 'Posture', score: metrics?.posture?.score ?? 90, icon: Compass, weight: '10%' },
    { label: 'Background', score: metrics?.background?.score ?? 88, icon: Image, weight: '10%' },
  ];

  // Radial progress circle math
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (overallScore / 100) * circumference;

  return (
    <div className="bg-studio-900/90 border border-studio-700/60 rounded-2xl p-4 backdrop-blur-md">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
          LIVE STUDIO SCORE
        </h3>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-studio-800 text-indigo-300 border border-studio-700 font-medium">
          Weighted Model
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Circular Gauge */}
        <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r={radius}
              className="stroke-studio-800"
              strokeWidth="8"
              fill="transparent"
            />
            <circle
              cx="50"
              cy="50"
              r={radius}
              className={`${ringStroke} transition-all duration-500 ease-out`}
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className={`text-2xl font-black tracking-tight ${scoreText}`}>
              {overallScore}
            </span>
            <span className="text-[9px] font-bold text-slate-500 font-mono uppercase">/100</span>
          </div>
        </div>

        {/* Score Summary Text */}
        <div>
          <div className="text-sm font-bold text-slate-100">{qualityLabel}</div>
          <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
            Real-time weighted synthesis across vision, audio, and posture indicators.
          </p>
        </div>
      </div>

      {/* Breakdown Progress Bars */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 mt-4 pt-3 border-t border-studio-800/80">
        {breakdown.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="bg-studio-950/50 p-2 rounded-xl border border-studio-800/60">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                  <Icon className="w-3 h-3 text-indigo-400" />
                  {item.label}
                </span>
                <span className="font-mono font-bold text-slate-200">{item.score}</span>
              </div>
              <div className="w-full h-1.5 bg-studio-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    item.score >= 85 ? 'bg-emerald-500' : item.score >= 70 ? 'bg-amber-400' : 'bg-rose-500'
                  }`}
                  style={{ width: `${item.score}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
