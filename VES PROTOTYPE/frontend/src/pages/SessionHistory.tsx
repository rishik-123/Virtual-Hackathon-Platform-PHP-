import React, { useState, useEffect } from 'react';
import { History, Play, Award, Clock, ArrowRight, Video, RefreshCw, FileText } from 'lucide-react';
import { studioApi } from '../services/api';
import { PostRecordingReport } from '../types';

interface SessionHistoryProps {
  onSelectReport: (report: PostRecordingReport) => void;
  onOpenStudio: () => void;
}

export const SessionHistory: React.FC<SessionHistoryProps> = ({ onSelectReport, onOpenStudio }) => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const list = await studioApi.getSessions();
      setSessions(list);
    } catch (e) {
      console.warn('Failed to fetch session history:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleOpenSession = async (sessionId: string) => {
    try {
      const report = await studioApi.getSessionReport(sessionId);
      onSelectReport(report);
    } catch (e) {
      console.error('Failed to load session report:', e);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-brand-primary" />
            <h1 className="text-2xl font-black text-white tracking-tight">Author Session History</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">Review past recordings, scores, transcripts, and AI coaching summaries</p>
        </div>

        <button
          onClick={fetchSessions}
          className="p-2 rounded-xl bg-studio-900 hover:bg-studio-850 text-slate-300 border border-studio-700 text-xs flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Sessions List */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading session history...</div>
      ) : sessions.length === 0 ? (
        <div className="bg-studio-900/40 border border-studio-800 rounded-3xl p-12 text-center max-w-md mx-auto">
          <Video className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-base font-bold text-white">No Recordings Yet</h3>
          <p className="text-xs text-slate-400 mt-1 mb-6">
            Launch the studio dashboard to record your first professional session with real-time AI guidance.
          </p>
          <button
            onClick={onOpenStudio}
            className="px-6 py-3 rounded-xl bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold shadow-lg shadow-brand-glow"
          >
            Launch Studio
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sessions.map((sess) => (
            <div
              key={sess.id}
              onClick={() => handleOpenSession(sess.id)}
              className="bg-studio-900/80 hover:bg-studio-850 border border-studio-700/60 hover:border-indigo-500/40 rounded-2xl p-5 cursor-pointer transition-all shadow-md group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                    {sess.id}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-black text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                    <Award className="w-3.5 h-3.5" />
                    <span>{sess.overall_score ?? 88}/100</span>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-indigo-200 transition-colors">
                  Recording Session
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Recorded: {new Date(sess.created_at).toLocaleDateString()} at {new Date(sess.created_at).toLocaleTimeString()}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-studio-800 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  {Math.floor((sess.duration_sec || 0) / 60)}m {Math.floor((sess.duration_sec || 0) % 60)}s
                </span>

                <span className="flex items-center gap-1 text-indigo-400 font-semibold group-hover:translate-x-1 transition-transform">
                  <span>View Report</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
