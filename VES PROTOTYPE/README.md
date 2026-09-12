# VidyāStudio AI — AI-Powered Smart Recording Studio for Authors

> **VES TECHNOTHON PS-08**  
> **Sponsor:** Vibrant Publishers  
> **Product Name:** VidyāStudio AI  
> **Tagline:** *"Your AI Production Assistant for Professional Recording"*  
> **Core Philosophy:** **`DETECT ➔ ANALYZE ➔ GUIDE ➔ RECORD ➔ REPORT`**

---

## 🌟 Executive Summary & Problem Statement

Authors, educators, and subject matter experts (SMEs) often lack professional recording experience, studio lighting knowledge, or vocal coaching. During solo recording sessions, they struggle with:

- **Camera Positioning & Framing:** Sitting off-center, too close/far, or violating the rule-of-thirds.
- **Lighting & Exposure:** Harsh shadows, low front illumination, overexposed highlights, and unbalanced lighting.
- **Eye Contact & Gaze:** Looking at the script or preview monitor rather than directly into the camera lens.
- **Posture & Alignment:** Slouching or tilting head/shoulders during long lectures.
- **Audio Quality & Noise:** Microphone clipping, low volume, and room acoustic noise.
- **Speech Delivery:** Fast/slow WPM speaking pace, excessive filler words (*"um", "like", "actually", "basically"*), and long awkward pauses.

**VidyāStudio AI** completely reimagines the workflow. Rather than forcing authors into the inefficient loop of **`RECORD ➔ EDIT ➔ FIX PROBLEMS LATER`**, VidyāStudio AI acts as an intelligent, on-device production assistant before, during, and after recording with **zero physical hardware required**.

---

## 🏗️ System Architecture

```
                      +-----------------------------+
                      |          THE AUTHOR         |
                      |   (Records in a normal room)|
                      +--------------+--------------+
                                     |
                                     v
                 +---------------------------------------+
                 |     WebRTC Camera + Audio Stream      |
                 | (Live 1080p Video & Audio Input 30fps)|
                 +-------------------+-------------------+
                                     |
         +---------------------------+---------------------------+
         |                                                       |
         v                                                       v
+-------------------------------+               +-------------------------------+
|         React + Vite          |               |        Python + FastAPI       |
|  (Frontend User Interface)    |<====WebSocket>|    (Backend AI Engine)        |
|  - Pro Studio Dashboard       |  Live Frames  |  - OpenCV Face & Framing      |
|  - Live Framing Sweetspot     |  & Metrics    |  - Lab Color Space Lighting   |
|  - Floating Teleprompter      |               |  - Gaze & Posture Analyzer    |
|  - Pre-Recording Check        |               |  - RMS & Audio VU Metering    |
|  - Post-Recording Report      |               |  - Whisper Speech Intelligence|
+-------------------------------+               +---------------+---------------+
                                                                 |
                                                                 v
                                                +-------------------------------+
                                                |   Hardware Abstraction Layer  |
                                                |     (HAL - BaseAdapter)       |
                                                |  - MockHardwareAdapter (Live) |
                                                |  - ESP32MQTTAdapter (Firmware)|
                                                +---------------+---------------+
                                                                 | (Future Ready)
                                                                 v
                                                +-------------------------------+
                                                |    ESP32 Hardware Layer       |
                                                |  - Smart Ring Light (WS2812B) |
                                                |  - Motorized Camera Tilt Mount|
                                                |  - On-Air Tally LED Indicator |
                                                +-------------------------------+
```

---

## ✨ Key Features

### 1. Pre-Recording Studio Readiness Check
- 7-Point pre-flight verification: Camera Hardware, Face Detection, Rule-of-Thirds Framing, Lighting Illumination, Audio Level, Presenter Posture, Background Contrast.
- Computes an exact **Studio Readiness Score (%)** and delivers actionable fixes before recording begins.

### 2. Live Computer Vision Analysis (On-Device, Privacy-First)
- **Framing Sweetspot:** Evaluates face area ratio and horizontal/vertical offsets relative to the cinematic rule-of-thirds grid.
- **Estimated Camera Gaze:** Pupil & ocular symmetry tracking prompts the author to maintain eye contact with the audience.
- **Lighting & Exposure Profiler:** Computes luminance, face ROI brightness, clipping, and left-right key/fill light asymmetry.
- **Posture & Alignment:** Detects shoulder slope angle and spinal uprightness.
- **Background Clutter & Contrast:** Measures background visual entropy and contrast against presenter silhouette.

### 3. Acoustic & Speech Intelligence
- **Audio Metering:** Real-time dBFS, RMS, noise floor, and clipping detection.
- **Speech Transcription:** Automatic timestamped speech-to-text.
- **Speaking Pace (WPM):** Words-per-minute calculator with Slow, Optimal (120-160 WPM), and Fast classifications.
- **Crutch / Filler Word Engine:** Automatically detects and quantifies crutch words (*"um"*, *"uh"*, *"like"*, *"you know"*, *"actually"*, *"basically"*, etc.).
- **Silence & Pause Tracker:** Identifies awkward pauses (> 1.5s) with exact timestamp intervals.

### 4. Live AI Production Coach
- Deterministic, prioritized coaching advice during the recording session:
  1. *Priority 1:* Framing & Face Presence
  2. *Priority 2:* Audio Clipping & Noise
  3. *Priority 3:* Lighting Deficiencies
  4. *Priority 4:* Camera Gaze & Eye Contact
  5. *Priority 5:* Posture Alignment

### 5. Post-Recording Intelligence & Report
- Comprehensive multi-dimension score breakdown (Overall, Video, Audio, Presentation).
- Synchronized interactive timeline with timestamp-seeking video player.
- Downloadable broadcast SRT captions and structured JSON report.
- Structured AI Action Plan (*"What Went Well"*, *"What To Improve"*, *"Actionable Recommendations"*).

### 6. Hardware-Ready Architecture (ESP32 Integration)
- Fully decoupled **Hardware Abstraction Layer (HAL)** (`BaseHardwareAdapter`).
- Operates 100% in software via `MockHardwareAdapter` with an interactive on-screen Smart Hardware Visualizer.
- Ready for zero-code replacement with `ESP32HardwareAdapter` communicating via MQTT or HTTP REST.

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.10+
- Node.js v18+ & npm
- Webcam and Microphone

### 1. Backend Setup & Start
```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server (runs at http://localhost:8000)
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Frontend Setup & Start
```bash
# In a new terminal, navigate to frontend
cd frontend

# Install packages
npm install

# Start Vite dev server (runs at http://localhost:5173)
npm run dev
```

Open `http://localhost:5173` in your browser to launch VidyāStudio AI.

---

## 🧪 Running Automated Tests

Run the complete test suite verifying scoring engines, computer vision metrics, audio RMS analysis, filler-word tracking, and hardware state transitions:

```bash
# From workspace root
python -m pytest backend/tests/test_studio_ai.py -v
```

All unit tests run locally without cloud dependencies.

---

## 🎬 Hackathon Demonstration Workflow

Follow these steps for a complete live demonstration:

1. **Step 1 — Landing Page:** Open `http://localhost:5173`. Click **"Open Studio Dashboard"**.
2. **Step 2 — Permissions & Camera Activation:** Grant webcam and microphone permissions.
3. **Step 3 — Pre-Recording Check:** Click **"Studio Check"** to see the real-time 7-point readiness checklist.
4. **Step 4 — Framing Test:** Intentionally sit slightly to the left. Notice the AI overlay change from Emerald to Amber with the guidance *"← Move Slightly Left"*. Sit back in center to restore *"Optimal Framing"*.
5. **Step 5 — Lighting & Hardware Test:** Dim your light or cover light source. Notice the AI Coach notify *"Lighting is low"*, and watch the Smart Hardware Visualizer auto-compensate the virtual Ring Light intensity from 70% to 85%.
6. **Step 6 — Recording Session:** Click **"START RECORDING"**. The tally indicator turns **ON AIR (RED)**.
7. **Step 7 — Natural Speech & Teleprompter:** Open the floating Teleprompter, start auto-scroll, and speak for 20-30 seconds with natural pauses and a filler word (*"um"*, *"actually"*).
8. **Step 8 — Finish Recording:** Click **"FINISH RECORDING"**. The system saves the video locally, processes speech transcripts, and redirects to the **Post-Recording Quality Report**.
9. **Step 9 — Analytical Report:**
   - Review the Overall Score (0-100) and Sub-scores.
   - Inspect the Speaking Pace (WPM) and Filler Word Breakdown.
   - Click a timeline marker to seek the video player.
   - Click **"Download SRT"** to export subtitle captions.
10. **Step 10 — Session History:** Navigate to **Session History** to verify persistent SQLite storage.

---

## 📁 Repository Structure

```
vidyastudio-ai/
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   │   ├── coach.py            # Real-time Prioritized AI Coach
│   │   │   └── scoring.py          # Deterministic Studio Scoring Model
│   │   ├── api/
│   │   │   └── endpoints.py        # REST API Routes & Media Handlers
│   │   ├── audio/
│   │   │   ├── audio_analyzer.py   # RMS, dBFS, Clipping & Noise
│   │   │   └── speech_transcriber.py# Speech Intelligence & SRT Generator
│   │   ├── core/
│   │   │   └── config.py           # Studio Thresholds & Paths
│   │   ├── cv/
│   │   │   ├── background_analyzer.py # Clutter & Depth Blur
│   │   │   ├── face_framing.py     # Rule-of-Thirds & Head Tilt
│   │   │   ├── gaze_detector.py    # Camera Gaze & Eye Contact
│   │   │   ├── lighting_analyzer.py# Lab Luminance & Asymmetry
│   │   │   ├── posture_detector.py # Shoulder Slope & Alignment
│   │   │   └── pipeline.py         # Unified High-Throughput CV Engine
│   │   ├── hardware/
│   │   │   ├── adapter.py          # BaseHardwareAdapter Interface
│   │   │   ├── mock_adapter.py     # Stateful Mock Simulation
│   │   │   └── esp32_adapter.py    # ESP32 MQTT / HTTP Driver
│   │   ├── models/
│   │   │   └── session.py          # Pydantic & Telemetry Schemas
│   │   ├── services/
│   │   │   └── session_service.py  # SQLite DB & Report Generation
│   │   └── main.py                 # FastAPI Application & WebSocket Stream
│   ├── tests/
│   │   ├── conftest.py             # Test Environment Setup
│   │   └── test_studio_ai.py       # Automated Pytest Suite
│   └── requirements.txt            # Python Dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AudioVuMeter.tsx
│   │   │   ├── HardwareVisualizer.tsx
│   │   │   ├── LiveAICoachCard.tsx
│   │   │   ├── LiveFramingOverlay.tsx
│   │   │   ├── Navbar.tsx
│   │   │   ├── PreRecordingCheckModal.tsx
│   │   │   ├── QualityScoreGauge.tsx
│   │   │   └── Teleprompter.tsx
│   │   ├── hooks/
│   │   │   ├── useSpeechRecognition.ts
│   │   │   └── useStudioCamera.ts
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx
│   │   │   ├── PostRecordingReport.tsx
│   │   │   ├── SessionHistory.tsx
│   │   │   ├── SettingsPage.tsx
│   │   │   └── StudioDashboard.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── data/
│   ├── recordings/                 # Saved Local Video Media
│   ├── reports/                    # Generated JSON & SRT Reports
│   └── vidyastudio.db              # SQLite Database
├── .env.example
└── README.md
```

---

## 🔌 Future ESP32 Hardware Integration Plan

VidyāStudio AI was designed from day one with a hardware-ready architecture. The future hardware expansion kit consists of:
1. **ESP32-S3 Microcontroller:** Embedded Wi-Fi/Bluetooth hub running FreeRTOS with MQTT client.
2. **NeoPixel Ring Light (WS2812B):** Dual-channel warm/cool white ring light commanded via `/api/hardware/light`.
3. **Pan/Tilt Micro-Servos (SG90):** Auto-adjusts webcam elevation to presenter eye-level based on detected vertical sweetspot offset.
4. **On-Air Tally Box:** Dual-color broadcast indicator (Green = Standby, Red = Recording).

---

## 🏆 VES Technothon Presentation Highlights
- **100% Working Prototype:** Fully functional camera, microphone, computer vision, speech transcription, and reporting pipeline.
- **Privacy First:** Zero cloud uploads required for core vision and acoustic analysis.
- **Modern Studio Aesthetics:** Tailored dark glassmorphic design crafted for high-impact demonstrations.
