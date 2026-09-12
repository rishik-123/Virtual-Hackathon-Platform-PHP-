import React from 'react';
import { 
  Sparkles, Camera, Mic, Sun, ShieldCheck, Cpu, ArrowRight, CheckCircle2, 
  Layers, Volume2, Award, Zap, FileText, ChevronRight, Video
} from 'lucide-react';

interface LandingPageProps {
  onOpenStudio: () => void;
  onOpenHistory: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenStudio, onOpenHistory }) => {
  return (
    <div className="relative min-h-screen bg-studio-950 text-slate-100 overflow-hidden pb-20">
      {/* Background Decorative Glow Orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-brand-primary/20 via-indigo-600/10 to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 -left-40 w-96 h-96 bg-brand-accent/10 blur-[100px] pointer-events-none" />

      {/* Hero Section */}
      <section className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-16 text-center">
        {/* Top Tagline Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-studio-900/80 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-8 shadow-inner animate-in fade-in slide-in-from-top-3">
          <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
          <span>VES TECHNOTHON PS-08 • Sponsored by Vibrant Publishers</span>
        </div>

        {/* Main Heading */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] max-w-4xl mx-auto">
          Turn Your Ordinary Room Into An{' '}
          <span className="bg-gradient-to-r from-brand-primary via-indigo-300 to-brand-accent bg-clip-text text-transparent">
            AI-Powered Smart Recording Studio
          </span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
          <strong className="text-white font-semibold">VidyāStudio AI</strong> acts as your intelligent personal production assistant before, during, and after recording. 
          Real-time framing, lighting balance, gaze tracking, posture alignment, and speech intelligence.
        </p>

        {/* Primary CTAs */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onOpenStudio}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-primary via-indigo-600 to-indigo-700 hover:from-brand-hover hover:to-indigo-600 text-white font-bold text-base shadow-xl shadow-brand-glow hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group"
          >
            <Video className="w-5 h-5" />
            <span>Open Studio Dashboard</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={onOpenHistory}
            className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-studio-900 hover:bg-studio-850 text-slate-200 border border-studio-700 font-semibold text-sm transition-all"
          >
            View Past Recording Reports
          </button>
        </div>

        {/* Value Proposition Pills */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>100% On-Device Privacy</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>No Physical Hardware Dependency</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Future ESP32 Ready</span>
          </div>
        </div>
      </section>

      {/* Paradigm Shift: DETECT -> GUIDE -> RECORD -> ANALYZE -> IMPROVE */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-br from-studio-900 via-studio-850 to-studio-900 border border-studio-700/80 rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
          <div className="text-center max-w-3xl mx-auto">
            <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-widest">
              THE VIDYĀSTUDIO PARADIGM
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-2">
              Why Fix Video Later When AI Guides You Live?
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Traditional recording forces authors to record blindly and spend hours in post-production. VidyāStudio AI eliminates retakes before they happen.
            </p>
          </div>

          {/* 5-Step Workflow Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mt-10">
            {[
              { step: '01', title: 'DETECT', desc: 'Webcam CV analyzes framing, eye contact, lighting asymmetry & noise.', icon: Camera },
              { step: '02', title: 'GUIDE', desc: 'Real-time AI Coach prompts actionable adjustments to sweetspot.', icon: Sparkles },
              { step: '03', title: 'RECORD', desc: 'Broadcast with teleprompter, live audio VU meters, and tally light.', icon: Video },
              { step: '04', title: 'ANALYZE', desc: 'Automated speech transcription, filler word extraction & WPM pace.', icon: Volume2 },
              { step: '05', title: 'IMPROVE', desc: 'Timestamped issue timeline, SRT export, and personalized author report.', icon: Award },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.step} className="bg-studio-950/80 border border-studio-800 rounded-2xl p-4 flex flex-col justify-between hover:border-indigo-500/40 transition-all group">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                        {s.step}
                      </span>
                      <Icon className="w-4 h-4 text-slate-400 group-hover:text-brand-primary transition-colors" />
                    </div>
                    <h3 className="text-sm font-bold text-white tracking-wide">{s.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-snug">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black text-white">Engineered for Broadcast-Grade Excellence</h2>
          <p className="text-sm text-slate-400 mt-2">Comprehensive suite of computer vision and acoustic intelligence modules</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-studio-900/60 border border-studio-800 rounded-2xl p-6 hover:border-studio-700 transition-all">
            <div className="w-10 h-10 rounded-xl bg-brand-primary/20 text-brand-primary flex items-center justify-center mb-4">
              <Camera className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Rule-of-Thirds Framing & Gaze</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Detects face distance, horizontal sweetspot, head tilt angles, and pupil gaze symmetry to guarantee direct audience eye contact.
            </p>
          </div>

          <div className="bg-studio-900/60 border border-studio-800 rounded-2xl p-6 hover:border-studio-700 transition-all">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
              <Sun className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Lighting & Contrast Analysis</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Real-time Lab luminance profiling detects underexposure, harsh shadows, and auto-compensates simulated ESP32 smart lighting.
            </p>
          </div>

          <div className="bg-studio-900/60 border border-studio-800 rounded-2xl p-6 hover:border-studio-700 transition-all">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
              <Volume2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Speech & Filler Word Intelligence</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Timestamped speech transcription calculates exact WPM speaking pace, flags crutch words ("um", "like", "actually"), and exports SRT captions.
            </p>
          </div>
        </div>
      </section>

      {/* Hardware Ready Callout */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-studio-900/40 border border-indigo-500/20 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Smart Hardware Ready (ESP32)</h3>
                <span className="text-[10px] font-bold bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/30">
                  HAL Integration
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">
                VidyāStudio AI includes an in-app Mock Hardware Layer simulating automated ring light dimming, CCT color temperature shifting, and on-air tally indicators ready for ESP32 microcontrollers.
              </p>
            </div>
          </div>

          <button
            onClick={onOpenStudio}
            className="px-6 py-3 rounded-xl bg-studio-800 hover:bg-studio-700 text-slate-200 text-xs font-bold border border-studio-600/50 whitespace-nowrap"
          >
            Launch Studio Demo
          </button>
        </div>
      </section>
    </div>
  );
};
