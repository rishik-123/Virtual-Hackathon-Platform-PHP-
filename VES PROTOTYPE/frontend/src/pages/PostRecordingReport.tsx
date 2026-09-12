import React, { useState, useRef } from 'react';
import { 
  PostRecordingReport, TimelineEvent, TranscriptSegment 
} from '../types';
import { 
  Award, Video, Volume2, Mic, Clock, Download, ArrowLeft, CheckCircle2, 
  AlertTriangle, Play, Sparkles, MessageSquare, Flame, TrendingUp, Compass, Sun, Shield
} from 'lucide-react';

interface PostRecordingReportProps {
  report: PostRecordingReport;
  onBackToStudio: () => void;
}

export const PostRecordingReportPage: React.FC<PostRecordingReportProps> = ({
  report,
  onBackToStudio,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'transcript' | 'timeline' | 'recommendations'>('overview');
  const videoPlayerRef = useRef<HTMLVideoElement | null>(null);

  const seekToTime = (seconds: number) => {
    if (videoPlayerRef.current) {
      videoPlayerRef.current.currentTime = seconds;
      videoPlayerRef.current.play().catch(() => {});
    }
  };

  const handleDownloadSrt = () => {
    window.open(`/api/sessions/${report.session_id}/srt`, '_blank');
  };

  const handleDownloadJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(report, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `vidyastudio_report_${report.session_id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      {/* Top Navigation Back Action */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBackToStudio}
          className="flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white bg-studio-900 hover:bg-studio-850 px-4 py-2 rounded-xl border border-studio-700 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Studio</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadSrt}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-studio-900 hover:bg-studio-800 text-indigo-300 text-xs font-semibold border border-indigo-500/30 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download SRT</span>
          </button>

          <button
            onClick={handleDownloadJson}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-studio-900 hover:bg-studio-800 text-slate-300 text-xs font-semibold border border-studio-700 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Main Score Hero Card */}
      <div className="bg-gradient-to-br from-studio-900 via-studio-850 to-studio-900 border border-studio-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl mb-8 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary/20 text-indigo-300 border border-brand-primary/30 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Recording Quality Report</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Presentation Master Performance
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
              Session Duration: {Math.floor(report.duration_sec / 60)}m {Math.floor(report.duration_sec % 60)}s • Created: {new Date(report.created_at).toLocaleTimeString()}
            </p>
          </div>

          {/* Large Overall Studio Score Badge */}
          <div className="bg-studio-950/80 border border-studio-700/80 rounded-2xl p-4 sm:p-5 flex items-center gap-5 shrink-0 shadow-inner">
            <div className="text-center">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">OVERALL SCORE</span>
              <div className="text-4xl sm:text-5xl font-black text-transparent bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text">
                {report.overall_score}
              </div>
              <span className="text-[10px] text-slate-500 font-mono">/100 EXCELLENT</span>
            </div>

            <div className="w-px h-12 bg-studio-800" />

            <div className="space-y-1 text-xs">
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Video Score</span>
                <span className="font-bold text-slate-200">{report.video_score}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Audio Score</span>
                <span className="font-bold text-slate-200">{report.audio_score}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Presentation</span>
                <span className="font-bold text-slate-200">{report.presentation_score}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex items-center gap-2 border-b border-studio-800 pb-3 mb-6 overflow-x-auto">
        {[
          { id: 'overview', label: 'Score & Key Metrics', icon: Award },
          { id: 'timeline', label: 'Interactive Timeline', icon: Clock },
          { id: 'transcript', label: 'Transcript & Fillers', icon: MessageSquare },
          { id: 'recommendations', label: 'AI Action Plan', icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-brand-primary text-white shadow-md shadow-brand-glow'
                  : 'bg-studio-900/60 text-slate-400 hover:text-slate-200 hover:bg-studio-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview & Metrics */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* 4 Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-studio-900/80 border border-studio-700/60 rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-mono">SPEAKING PACE</span>
                <TrendingUp className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-black text-white">{report.speaking_pace.wpm} <span className="text-xs font-normal text-slate-400">WPM</span></div>
              <span className={`inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold ${
                report.speaking_pace.classification === 'Optimal' 
                  ? 'bg-emerald-500/20 text-emerald-300' 
                  : 'bg-amber-500/20 text-amber-300'
              }`}>
                {report.speaking_pace.classification} Tempo (Target 120-160)
              </span>
            </div>

            <div className="bg-studio-900/80 border border-studio-700/60 rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-mono">FILLER RATE</span>
                <Flame className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-black text-white">{report.filler_stats.filler_rate_percent}%</div>
              <p className="text-[11px] text-slate-400 mt-1">
                {report.filler_stats.filler_count} crutch words in {report.filler_stats.total_words} words
              </p>
            </div>

            <div className="bg-studio-900/80 border border-studio-700/60 rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-mono">LONG PAUSES</span>
                <Clock className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-black text-white">{report.silence_events.length}</div>
              <p className="text-[11px] text-slate-400 mt-1">
                Pauses lasting &gt; 1.5s detected
              </p>
            </div>

            <div className="bg-studio-900/80 border border-studio-700/60 rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-mono">FRAMING & GAZE</span>
                <Compass className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-white">{report.framing_score}<span className="text-xs font-normal text-slate-400">/100</span></div>
              <p className="text-[11px] text-slate-400 mt-1">
                Rule-of-thirds alignment score
              </p>
            </div>
          </div>

          {/* Sub-scores Matrix */}
          <div className="bg-studio-900/60 border border-studio-800 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white mb-4">Detailed Dimension Analysis</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { label: 'Framing & Distance', score: report.framing_score, icon: Video },
                { label: 'Lighting Illumination', score: report.lighting_score, icon: Sun },
                { label: 'Camera Gaze & Eyes', score: report.gaze_score, icon: Compass },
                { label: 'Shoulder Posture', score: report.posture_score, icon: Compass },
                { label: 'Background Quality', score: report.background_score, icon: Video },
                { label: 'Audio Clarity', score: report.audio_score, icon: Mic },
              ].map((item) => (
                <div key={item.label} className="bg-studio-950/60 p-3.5 rounded-xl border border-studio-800">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-300 font-medium">{item.label}</span>
                    <span className="font-mono font-bold text-white">{item.score}/100</span>
                  </div>
                  <div className="w-full h-1.5 bg-studio-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.score >= 80 ? 'bg-emerald-400' : 'bg-amber-400'}`}
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Interactive Timeline */}
      {activeTab === 'timeline' && (
        <div className="bg-studio-900/60 border border-studio-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Event Log & Coaching Timeline</h3>
              <p className="text-xs text-slate-400">Click any event timestamp to seek video playback</p>
            </div>
          </div>

          {/* Timeline Events List */}
          <div className="space-y-3">
            {report.timeline.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No major anomalies detected during recording. Flawless session!</p>
            ) : (
              report.timeline.map((ev, idx) => (
                <div
                  key={idx}
                  onClick={() => seekToTime(ev.timestamp_sec)}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-studio-950/70 hover:bg-studio-800/80 border border-studio-800/80 cursor-pointer transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <button className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 font-mono text-xs font-bold border border-indigo-500/20 group-hover:bg-brand-primary group-hover:text-white transition-colors">
                      {ev.timestamp_formatted}
                    </button>
                    <div>
                      <div className="text-xs font-bold text-slate-200">{ev.title}</div>
                      <div className="text-[11px] text-slate-400">{ev.description}</div>
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    ev.severity === 'ALERT'
                      ? 'bg-rose-500/20 text-rose-300'
                      : ev.severity === 'WARNING'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-indigo-500/20 text-indigo-300'
                  }`}>
                    {ev.category}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Transcript & Fillers */}
      {activeTab === 'transcript' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-studio-900/60 border border-studio-800 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white mb-4">Speech Transcription</h3>
            <div className="space-y-4 max-h-[480px] overflow-y-auto pr-2">
              {report.transcript.map((seg) => (
                <div key={seg.id} className="bg-studio-950/70 p-3.5 rounded-xl border border-studio-800">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                    <span className="font-mono text-indigo-400 font-semibold">
                      {Math.floor(seg.start_sec / 60).toString().padStart(2, '0')}:{(seg.start_sec % 60).toFixed(0).padStart(2, '0')} - {Math.floor(seg.end_sec / 60).toString().padStart(2, '0')}:{(seg.end_sec % 60).toFixed(0).padStart(2, '0')}
                    </span>
                    {seg.filler_words.length > 0 && (
                      <span className="text-[10px] font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/30">
                        {seg.filler_words.length} Filler Words
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
                    {seg.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-studio-900/60 border border-studio-800 rounded-2xl p-4">
              <h4 className="text-xs font-bold text-slate-200 uppercase font-mono mb-3">
                CRUTCH WORD BREAKDOWN
              </h4>
              {Object.keys(report.filler_stats.frequent_fillers).length === 0 ? (
                <p className="text-xs text-slate-400">Zero filler words detected! Clean speech delivery.</p>
              ) : (
                <div className="space-y-2">
                  {Object.entries(report.filler_stats.frequent_fillers).map(([word, count]) => (
                    <div key={word} className="flex items-center justify-between bg-studio-950/60 p-2 rounded-xl border border-studio-800 text-xs">
                      <span className="font-semibold text-slate-300">"{word}"</span>
                      <span className="font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                        {count} times
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: AI Recommendations */}
      {activeTab === 'recommendations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-bold text-emerald-300 uppercase tracking-wide">WHAT WENT WELL</h3>
            </div>
            <ul className="space-y-2.5">
              {report.summary_what_went_well.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-200 leading-relaxed">
                  <span className="text-emerald-400 mt-0.5">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-amber-950/20 border border-amber-500/30 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wide">WHAT TO IMPROVE</h3>
            </div>
            <ul className="space-y-2.5">
              {report.summary_what_to_improve.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-200 leading-relaxed">
                  <span className="text-amber-400 mt-0.5">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 bg-studio-900/60 border border-studio-800 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-brand-primary" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wide">ACTIONABLE RECOMMENDATIONS</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {report.actionable_recommendations.map((rec, idx) => (
                <div key={idx} className="bg-studio-950/60 p-3.5 rounded-xl border border-studio-800 text-xs text-slate-300 leading-relaxed">
                  {rec}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
