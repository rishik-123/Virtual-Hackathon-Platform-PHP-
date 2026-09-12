import React, { useState, useEffect } from 'react';
import { Settings, Camera, Mic, Volume2, Cpu, Plus, X, Save, Check } from 'lucide-react';
import { StudioSettings } from '../types';

interface SettingsPageProps {
  settings: StudioSettings;
  onSaveSettings: (newSettings: StudioSettings) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ settings, onSaveSettings }) => {
  const [current, setCurrent] = useState<StudioSettings>(settings);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [newFiller, setNewFiller] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    navigator.mediaDevices?.enumerateDevices().then((devices) => {
      setVideoDevices(devices.filter((d) => d.kind === 'videoinput'));
      setAudioDevices(devices.filter((d) => d.kind === 'audioinput'));
    }).catch(() => {});
  }, []);

  const handleAddFiller = () => {
    const trimmed = newFiller.trim().toLowerCase();
    if (trimmed && !current.fillerWords.includes(trimmed)) {
      setCurrent({
        ...current,
        fillerWords: [...current.fillerWords, trimmed],
      });
      setNewFiller('');
    }
  };

  const handleRemoveFiller = (word: string) => {
    setCurrent({
      ...current,
      fillerWords: current.fillerWords.filter((w) => w !== word),
    });
  };

  const handleSave = () => {
    onSaveSettings(current);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-brand-primary" />
            <h1 className="text-2xl font-black text-white tracking-tight">Studio Settings</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">Configure audio/video hardware, filler detection dictionaries, and pacing</p>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold shadow-lg shadow-brand-glow transition-all"
        >
          {savedSuccess ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          <span>{savedSuccess ? 'Saved!' : 'Save Changes'}</span>
        </button>
      </div>

      <div className="space-y-6">
        {/* Device Selection */}
        <div className="bg-studio-900/80 border border-studio-700/60 rounded-2xl p-6">
          <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Camera className="w-4 h-4 text-indigo-400" />
            <span>Hardware Capture Inputs</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Primary Camera
              </label>
              <select
                value={current.selectedCameraId}
                onChange={(e) => setCurrent({ ...current, selectedCameraId: e.target.value })}
                className="w-full bg-studio-950 border border-studio-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-brand-primary"
              >
                <option value="">Default Web Camera</option>
                {videoDevices.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `Camera (${d.deviceId.slice(0, 8)})`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Microphone Input
              </label>
              <select
                value={current.selectedMicId}
                onChange={(e) => setCurrent({ ...current, selectedMicId: e.target.value })}
                className="w-full bg-studio-950 border border-studio-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-brand-primary"
              >
                <option value="">Default Studio Microphone</option>
                {audioDevices.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `Microphone (${d.deviceId.slice(0, 8)})`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Filler Word Dictionary */}
        <div className="bg-studio-900/80 border border-studio-700/60 rounded-2xl p-6">
          <h2 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-amber-400" />
            <span>Crutch / Filler Word Dictionary</span>
          </h2>
          <p className="text-xs text-slate-400 mb-4">
            These words and phrases will be automatically monitored and highlighted during transcription.
          </p>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newFiller}
              onChange={(e) => setNewFiller(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddFiller()}
              placeholder="Add word (e.g. 'basically', 'you know')"
              className="flex-1 bg-studio-950 border border-studio-700 rounded-xl px-3.5 py-2 text-xs text-slate-200 outline-none focus:border-brand-primary"
            />
            <button
              onClick={handleAddFiller}
              className="px-4 py-2 bg-studio-800 hover:bg-studio-700 text-slate-200 text-xs font-semibold rounded-xl border border-studio-600 flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {current.fillerWords.map((word) => (
              <span
                key={word}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-studio-950 border border-studio-700/80 text-xs font-medium text-slate-200"
              >
                <span>"{word}"</span>
                <button
                  onClick={() => handleRemoveFiller(word)}
                  className="text-slate-500 hover:text-rose-400"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* ESP32 Hardware Endpoint Configuration */}
        <div className="bg-studio-900/80 border border-studio-700/60 rounded-2xl p-6">
          <h2 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            <span>ESP32 Hardware Layer Setup</span>
          </h2>
          <p className="text-xs text-slate-400 mb-4">
            Target IP or MQTT broker URL for connecting physical ESP32 Smart Studio ring lights.
          </p>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              ESP32 HTTP/MQTT Endpoint
            </label>
            <input
              type="text"
              value={current.esp32Endpoint}
              onChange={(e) => setCurrent({ ...current, esp32Endpoint: e.target.value })}
              className="w-full bg-studio-950 border border-studio-700 rounded-xl px-3.5 py-2 text-xs text-slate-200 outline-none focus:border-brand-primary font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
