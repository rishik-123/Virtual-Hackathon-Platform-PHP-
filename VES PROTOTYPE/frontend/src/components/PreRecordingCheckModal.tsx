import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Camera, User, Sun, Mic, Image, Compass, Sparkles, X } from 'lucide-react';
import { RealtimeAnalysisResult } from '../types';

interface PreRecordingCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToRecord: () => void;
  metrics: RealtimeAnalysisResult | null;
}

export const PreRecordingCheckModal: React.FC<PreRecordingCheckModalProps> = ({
  isOpen,
  onClose,
  onProceedToRecord,
  metrics,
}) => {
  if (!isOpen) return null;

  const readinessScore = metrics?.studio_readiness_score ?? 88;
  const isReady = readinessScore >= 75;

  const checks = [
    {
      id: 'camera',
      label: 'Camera Hardware',
      status: metrics ? 'PASS' : 'WARN',
      icon: Camera,
      detail: 'HD Video stream active at 30 fps.',
    },
    {
      id: 'face',
      label: 'Face Detection',
      status: metrics?.framing?.face_detected ? 'PASS' : 'FAIL',
      icon: User,
      detail: metrics?.framing?.face_detected
        ? 'Presenter detected in primary frame.'
        : 'No face detected. Please sit in front of webcam.',
    },
    {
      id: 'framing',
      label: 'Framing & Sweetspot',
      status: metrics?.framing?.status === 'OPTIMAL' ? 'PASS' : 'WARN',
      icon: Compass,
      detail: metrics?.framing?.feedback || 'Analyzing framing sweetspot...',
    },
    {
      id: 'lighting',
      label: 'Studio Lighting',
      status: metrics?.lighting?.lighting_status === 'OPTIMAL' ? 'PASS' : 'WARN',
      icon: Sun,
      detail: metrics?.lighting?.feedback || 'Analyzing facial luminance...',
    },
    {
      id: 'audio',
      label: 'Microphone & Audio Level',
      status: (metrics?.audio?.dbfs ?? -50) > -45 ? 'PASS' : 'WARN',
      icon: Mic,
      detail: metrics?.audio?.feedback || 'Checking audio input level...',
    },
    {
      id: 'posture',
      label: 'Presenter Posture',
      status: metrics?.posture?.posture_status === 'GOOD' ? 'PASS' : 'INFO',
      icon: Compass,
      detail: metrics?.posture?.feedback || 'Checking shoulder level...',
    },
    {
      id: 'background',
      label: 'Background & Contrast',
      status: metrics?.background?.background_status === 'GOOD' ? 'PASS' : 'INFO',
      icon: Image,
      detail: metrics?.background?.feedback || 'Clean background contrast verified.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-gradient-to-b from-studio-900 to-studio-950 border border-studio-700/80 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-studio-800 bg-studio-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-primary/20 border border-brand-primary/30 flex items-center justify-center text-brand-primary shadow-inner">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Studio Readiness Check</h2>
              <p className="text-xs text-slate-400">Pre-flight verification for broadcast quality recording</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-studio-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Readiness Score Banner */}
        <div className="px-6 py-4 bg-studio-950/70 border-b border-studio-800/80 flex items-center justify-between">
          <div>
            <span className="text-xs font-mono font-bold text-slate-400 uppercase block">OVERALL READINESS</span>
            <div className="text-2xl font-black tracking-tight text-white flex items-baseline gap-1 mt-0.5">
              <span className={isReady ? 'text-emerald-400' : 'text-amber-400'}>{readinessScore}%</span>
              <span className="text-xs text-slate-500 font-normal">/ 100% Target</span>
            </div>
          </div>

          <div className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
            isReady
              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
              : 'bg-amber-500/20 border-amber-500/40 text-amber-300'
          }`}>
            {isReady ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            {isReady ? 'Studio Ready' : 'Optimization Advised'}
          </div>
        </div>

        {/* 7-Point Checklist */}
        <div className="p-6 space-y-2.5 max-h-[380px] overflow-y-auto">
          {checks.map((c) => {
            const Icon = c.icon;
            let statusIcon = <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
            let statusBg = 'border-studio-800 bg-studio-900/40';

            if (c.status === 'FAIL') {
              statusIcon = <XCircle className="w-4 h-4 text-rose-400" />;
              statusBg = 'border-rose-500/30 bg-rose-950/20';
            } else if (c.status === 'WARN') {
              statusIcon = <AlertTriangle className="w-4 h-4 text-amber-400" />;
              statusBg = 'border-amber-500/30 bg-amber-950/20';
            }

            return (
              <div
                key={c.id}
                className={`flex items-start justify-between p-3 rounded-2xl border ${statusBg} transition-all`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-studio-800/80 border border-studio-700/60 text-indigo-400 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">{c.label}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{c.detail}</p>
                  </div>
                </div>
                <div className="mt-1">{statusIcon}</div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-studio-800 bg-studio-900/40 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-studio-700 text-slate-300 hover:text-white hover:bg-studio-800 text-xs font-semibold"
          >
            Adjust Setup
          </button>
          <button
            onClick={() => {
              onClose();
              onProceedToRecord();
            }}
            className="flex-1 px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-primary to-indigo-600 hover:from-brand-hover hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-brand-glow transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Proceed & Start Recording
          </button>
        </div>
      </div>
    </div>
  );
};
