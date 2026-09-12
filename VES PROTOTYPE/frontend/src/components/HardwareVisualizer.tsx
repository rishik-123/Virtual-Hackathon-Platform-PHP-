import React, { useState, useEffect } from 'react';
import { Cpu, Sun, Thermometer, Radio, ArrowUpDown, Check, RefreshCw } from 'lucide-react';
import { HardwareState } from '../types';
import { studioApi } from '../services/api';

interface HardwareVisualizerProps {
  isRecording?: boolean;
}

export const HardwareVisualizer: React.FC<HardwareVisualizerProps> = ({ isRecording }) => {
  const [hardwareState, setHardwareState] = useState<HardwareState | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchState = async () => {
    try {
      const state = await studioApi.getHardwareState();
      setHardwareState(state);
    } catch (e) {
      console.warn('Hardware state fetch warning:', e);
    }
  };

  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleLightChange = async (val: number) => {
    try {
      setLoading(true);
      const res = await studioApi.setHardwareLight(val, hardwareState?.color_temperature_k || 4500);
      setHardwareState(res.state);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-studio-900/90 border border-studio-700/60 rounded-2xl p-4 backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wide font-mono">
                SMART HARDWARE READY
              </h3>
              <span className="px-1.5 py-0.5 text-[9px] font-bold bg-amber-500/20 text-amber-300 rounded border border-amber-500/30">
                ESP32 LAYER
              </span>
            </div>
            <p className="text-[10px] text-slate-400">Zero physical hardware required — ESP32 HAL active</p>
          </div>
        </div>

        <button
          onClick={fetchState}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-studio-800 transition-colors"
          title="Refresh Telemetry"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Simulated Ring Light Visualizer */}
      <div className="bg-studio-950/70 rounded-xl p-3 border border-studio-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Glowing Ring Light Widget */}
          <div
            className="w-12 h-12 rounded-full border-4 flex items-center justify-center transition-all duration-300 relative"
            style={{
              borderColor: `hsl(${40 + ((hardwareState?.color_temperature_k || 4500) - 2700) / 40}, 100%, 65%)`,
              boxShadow: `0 0 ${(hardwareState?.light_intensity || 70) * 0.25}px rgba(245, 158, 11, ${(hardwareState?.light_intensity || 70) / 100})`,
              backgroundColor: isRecording ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.05)',
            }}
          >
            {isRecording && (
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping absolute" />
            )}
            <Sun className="w-4 h-4 text-amber-300" />
          </div>

          <div>
            <div className="text-xs font-bold text-slate-200">
              LED Ring Light ({hardwareState?.light_intensity ?? 75}%)
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
              Auto-Compensating via CV | {hardwareState?.color_temperature_k ?? 4500}K
            </div>
          </div>
        </div>

        {/* Tally / Recording Status Indicator */}
        <div className="flex flex-col items-end gap-1">
          <div className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold flex items-center gap-1.5 border ${
            isRecording
              ? 'bg-rose-500/20 border-rose-500/40 text-rose-300 animate-pulse'
              : 'bg-studio-800 border-studio-700 text-slate-400'
          }`}>
            <Radio className="w-3 h-3" />
            <span>{isRecording ? 'ON AIR' : 'STANDBY'}</span>
          </div>
        </div>
      </div>

      {/* Quick Adjustment Controls */}
      <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
        <div className="bg-studio-950/40 p-2 rounded-xl border border-studio-800/60">
          <div className="flex justify-between text-[10px] text-slate-400 mb-1">
            <span>LIGHT POWER</span>
            <span className="font-mono text-slate-200">{hardwareState?.light_intensity ?? 75}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={hardwareState?.light_intensity ?? 75}
            onChange={(e) => handleLightChange(Number(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer h-1.5"
          />
        </div>

        <div className="bg-studio-950/40 p-2 rounded-xl border border-studio-800/60 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 block">SERVO TILT</span>
            <span className="text-xs font-mono font-bold text-slate-200">
              {hardwareState?.motorized_tilt_deg ?? 0}°
            </span>
          </div>
          <span className="text-[10px] text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
            Eye-Level
          </span>
        </div>
      </div>
    </div>
  );
};
