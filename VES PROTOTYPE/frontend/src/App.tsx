import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';
import { StudioDashboard } from './pages/StudioDashboard';
import { PostRecordingReportPage } from './pages/PostRecordingReport';
import { SessionHistory } from './pages/SessionHistory';
import { SettingsPage } from './pages/SettingsPage';
import { PostRecordingReport, StudioSettings } from './types';

export function App() {
  const [currentTab, setCurrentTab] = useState<'landing' | 'studio' | 'report' | 'history' | 'settings'>('landing');
  const [activeReport, setActiveReport] = useState<PostRecordingReport | null>(null);
  const [settings, setSettings] = useState<StudioSettings>({
    selectedCameraId: '',
    selectedMicId: '',
    fillerWords: [
      'um', 'uh', 'like', 'you know', 'actually', 'basically', 
      'literally', 'sort of', 'kind of', 'i mean', 'so yeah', 'right'
    ],
    optimalMinWpm: 120,
    optimalMaxWpm: 160,
    enableBackgroundBlur: false,
    enableTeleprompter: false,
    esp32Endpoint: 'http://192.168.4.1',
    useDemoMode: false,
  });

  const handleReportGenerated = (report: PostRecordingReport) => {
    setActiveReport(report);
    setCurrentTab('report');
  };

  const handleSelectReportFromHistory = (report: PostRecordingReport) => {
    setActiveReport(report);
    setCurrentTab('report');
  };

  return (
    <div className="min-h-screen bg-studio-950 text-slate-100 flex flex-col font-sans">
      <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />

      <main className="flex-1">
        {currentTab === 'landing' && (
          <LandingPage
            onOpenStudio={() => setCurrentTab('studio')}
            onOpenHistory={() => setCurrentTab('history')}
          />
        )}

        {currentTab === 'studio' && (
          <StudioDashboard
            onReportGenerated={handleReportGenerated}
            settings={settings}
          />
        )}

        {currentTab === 'report' && activeReport && (
          <PostRecordingReportPage
            report={activeReport}
            onBackToStudio={() => setCurrentTab('studio')}
          />
        )}

        {currentTab === 'history' && (
          <SessionHistory
            onSelectReport={handleSelectReportFromHistory}
            onOpenStudio={() => setCurrentTab('studio')}
          />
        )}

        {currentTab === 'settings' && (
          <SettingsPage
            settings={settings}
            onSaveSettings={(newSet) => setSettings(newSet)}
          />
        )}
      </main>
    </div>
  );
}

export default App;
