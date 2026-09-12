import React from 'react';
import { Video, Sparkles, History, Settings, Cpu, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  currentTab: 'landing' | 'studio' | 'report' | 'history' | 'settings';
  setCurrentTab: (tab: 'landing' | 'studio' | 'report' | 'history' | 'settings') => void;
  isRecording?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab, isRecording }) => {
  return (
    <header className="sticky top-0 z-40 bg-studio-900/80 backdrop-blur-md border-b border-studio-700/60 px-4 lg:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          onClick={() => setCurrentTab('landing')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary via-indigo-500 to-brand-accent p-0.5 shadow-lg shadow-brand-glow group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-studio-900 rounded-[10px] flex items-center justify-center">
              <Video className="w-5 h-5 text-brand-primary group-hover:text-white transition-colors" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-200 bg-clip-text text-transparent">
                VidyāStudio AI
              </span>
              <span className="px-2 py-0.5 text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30">
                PROTOTYPE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium tracking-wide">AI Production Assistant for Authors</p>
          </div>
        </div>

        {/* Center Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 bg-studio-950/60 p-1.5 rounded-xl border border-studio-700/40">
          <button
            onClick={() => setCurrentTab('landing')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentTab === 'landing'
                ? 'bg-studio-800 text-white shadow-sm border border-studio-600/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-studio-900/50'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setCurrentTab('studio')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentTab === 'studio'
                ? 'bg-brand-primary text-white shadow-md shadow-brand-glow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-studio-900/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Studio Dashboard
            {isRecording && (
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping ml-1" />
            )}
          </button>
          <button
            onClick={() => setCurrentTab('history')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentTab === 'history'
                ? 'bg-studio-800 text-white shadow-sm border border-studio-600/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-studio-900/50'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Session History
          </button>
          <button
            onClick={() => setCurrentTab('settings')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              currentTab === 'settings'
                ? 'bg-studio-800 text-white shadow-sm border border-studio-600/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-studio-900/50'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Settings
          </button>
        </nav>

        {/* Right Action & Indicators */}
        <div className="flex items-center gap-3">
          {/* Privacy & Hardware badge */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>On-Device Privacy</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-studio-800/80 border border-studio-700/60 text-indigo-300 text-xs font-medium">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">ESP32 Ready</span>
          </div>
        </div>
      </div>
    </header>
  );
};
