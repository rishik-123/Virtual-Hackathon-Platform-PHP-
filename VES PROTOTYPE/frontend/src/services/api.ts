import { RealtimeAnalysisResult, PostRecordingReport, HardwareState } from '../types';

const API_BASE = '/api';

export const studioApi = {
  async checkHealth(): Promise<{ status: string; app: string; version: string }> {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('Backend health check failed');
    return res.json();
  },

  async analyzeFrame(imageBase64: string, audioDbfs: number): Promise<RealtimeAnalysisResult> {
    const res = await fetch(`${API_BASE}/analyze/frame`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_base64: imageBase64, audio_dbfs: audioDbfs }),
    });
    if (!res.ok) throw new Error('Frame analysis failed');
    return res.json();
  },

  async uploadRecording(sessionId: string, videoBlob: Blob): Promise<{ status: string; video_filename: string; url: string }> {
    const formData = new FormData();
    formData.append('session_id', sessionId);
    formData.append('file', videoBlob, `${sessionId}.webm`);

    const res = await fetch(`${API_BASE}/sessions/upload-recording`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Failed to upload recording media');
    return res.json();
  },

  async finalizeReport(payload: {
    session_id: string;
    duration_sec: number;
    video_filename?: string;
    timeline_events: any[];
    transcript_segments: any[];
    avg_metrics: Record<string, number>;
  }): Promise<PostRecordingReport> {
    const res = await fetch(`${API_BASE}/sessions/finalize-report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to generate recording report');
    return res.json();
  },

  async getSessions(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/sessions`);
    if (!res.ok) throw new Error('Failed to fetch session list');
    return res.json();
  },

  async getSessionReport(sessionId: string): Promise<PostRecordingReport> {
    const res = await fetch(`${API_BASE}/sessions/${sessionId}`);
    if (!res.ok) throw new Error('Failed to fetch report');
    return res.json();
  },

  async getHardwareState(): Promise<HardwareState> {
    const res = await fetch(`${API_BASE}/hardware/state`);
    if (!res.ok) throw new Error('Failed to get hardware state');
    return res.json();
  },

  async setHardwareLight(intensity: number, colorTempK: number = 4500): Promise<{ status: string; state: HardwareState }> {
    const res = await fetch(`${API_BASE}/hardware/light`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ intensity, color_temp_k: colorTempK }),
    });
    return res.json();
  },

  async setHardwareTally(active: boolean): Promise<{ status: string; state: HardwareState }> {
    const res = await fetch(`${API_BASE}/hardware/tally`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active }),
    });
    return res.json();
  },

  createLiveWebSocket(): WebSocket {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    return new WebSocket(`${protocol}//${host}/ws/live-studio`);
  }
};
