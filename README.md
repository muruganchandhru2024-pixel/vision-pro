# VisionFlow AI — AI-Powered Intelligent Traffic Monitoring System

> **See Beyond Traffic.**  
> *Turning Traffic Into Intelligence.*

Designed and Developed by **Chandhru M**  
Computer Science Engineering, **Sri Krishna College of Technology (SKCT), Coimbatore**  
- **LinkedIn**: [https://www.linkedin.com/in/chandhru-m](https://www.linkedin.com/in/chandhru-m)
- **Institutional Email**: 727824tucs044@skct.edu.in

---

## 🚦 Project Overview
VisionFlow AI is a production-oriented intelligent traffic monitoring and analytics platform. It combines state-of-the-art computer vision (Ultralytics YOLOv8), multi-object tracking (Centroid & IoU tracking), virtual line-crossing detection, 2D spatial trajectory heatmaps, and a Webster-inspired adaptive traffic signal optimization engine.

The platform serves two audiences:
1. **Recruiters and evaluators** seeking an architectural case study of an end-to-end full-stack computer vision system.
2. **Operators and researchers** testing actual AI inference on uploaded traffic videos, single images, and live browser camera feeds.

---

## 🛠️ Technology Stack

### Artificial Intelligence & Computer Vision
- **Model**: Ultralytics YOLOv8 (nano backbone, `yolov8n.pt`, 6.2 MB)
- **Framework**: PyTorch (CPU-optimized inference with automatic CUDA GPU acceleration)
- **Image & Video Processing**: OpenCV (`cv2`), NumPy, Pandas
- **Multi-Object Tracking**: Centroid & IoU trajectory association with unique ID persistence
- **Spatial Heatmaps**: Gaussian kernel density estimation (KDE) with thermal color mapping

### Backend
- **Framework**: FastAPI (Python 3.11 / 3.12)
- **Server**: Uvicorn (Asynchronous ASGI)
- **Database & ORM**: SQLite (local development) / PostgreSQL (production), SQLAlchemy 2.0
- **Reporting**: ReportLab (executive PDF generation) & Pandas (CSV telemetry)
- **Validation**: Pydantic V2

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **3D Graphics**: Three.js, React Three Fiber (`@react-three/fiber`), React Three Drei (`@react-three/drei`)
- **Data Visualization**: Recharts (Donut, Area timeline, Bar charts, Radar Traffic DNA)
- **Icons & UI**: Lucide React, Framer Motion

---

## 📂 Project Structure

```
visionflow-ai/
├── frontend/
│   ├── app/
│   │   ├── page.tsx               # Cinematic 3D Hero & Product Landing Page
│   │   ├── dashboard/             # Traffic Analytics Dashboard
│   │   ├── detection/             # AI Detection Lab (Video & Image Upload)
│   │   ├── monitoring/            # Live Edge Webcam Monitoring
│   │   ├── heatmap/               # Spatial Concentration Heatmap Visualizer
│   │   ├── smart-signal/          # Adaptive Signal Timing Simulator
│   │   ├── reports/               # History Logs & PDF/CSV Downloads
│   │   ├── project/               # Engineering Case Study (Recruiter Mode)
│   │   ├── architecture/          # Interactive System Architecture
│   │   ├── docs/                  # Technical Setup & API Reference
│   │   └── about/                 # Developer Profile (Chandhru M - SKCT)
│   ├── components/
│   │   ├── three/                 # 3D Smart City Intersection Canvas
│   │   ├── Navbar.tsx             # Responsive Navigation & Real-time AI Status
│   │   ├── Footer.tsx             # Academic & Professional Attribution
│   │   ├── CommandPalette.tsx     # Ctrl+K Navigation Modal
│   │   └── Logo.tsx               # Custom SVG Highway & CV Sensor Logo
│   ├── lib/
│   │   ├── api.ts                 # Typed Backend REST Client
│   │   └── demoData.ts            # Labeled Synthetic Demonstration Fallbacks
│   └── types/                     # TypeScript Domain Interfaces
├── backend/
│   ├── app/
│   │   ├── api/                   # FastAPI Endpoints (Analyses, Detect, Signals, Reports)
│   │   ├── core/                  # Configuration, Database Setup, Directory Staging
│   │   ├── models/                # SQLAlchemy Entity Models (Sessions, Events, Metrics)
│   │   ├── schemas/               # Pydantic Request/Response Data Contracts
│   │   ├── vision/                # YOLO Detector, Tracker, Line Counter, Annotator, Heatmap
│   │   ├── analytics/             # Congestion Scoring, Flow Rates, Traffic DNA
│   │   ├── reports/               # ReportLab PDF & Pandas CSV Generators
│   │   ├── workers/               # Background Video Processing Thread Pipeline
│   │   └── main.py                # FastAPI Application Entrypoint & Health Monitor
│   ├── tests/                     # Pytest Automated Test Suite
│   └── requirements.txt           # Pinned Python Dependencies
├── docs/                          # Architecture & API Specifications
├── docker-compose.yml             # Multi-Container Deployment Orchestration
├── pytest.ini                     # Test Runner Configuration
└── README.md
```

---

## ⚡ Quickstart Guide

### 1. Python AI Backend Setup

```bash
# Navigate to repository root
cd f:/visionpro

# Create and activate virtual environment
python -m venv backend/venv
backend\venv\Scripts\activate   # On Windows
# source backend/venv/bin/activate  # On Linux/macOS

# Install dependencies
pip install -r backend/requirements.txt

# Start the backend server
python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```

*Backend Health Check*: Visit `http://127.0.0.1:8000/api/health` in your browser or run:
```bash
curl http://127.0.0.1:8000/api/health
```

### 2. Next.js Frontend Setup

```bash
# In a new terminal:
cd frontend
npm install --legacy-peer-deps

# Run production build or development server
npm run dev
# or
npm run build && npm start
```

*Open Frontend*: Visit `http://localhost:3000` in your web browser.

---

## 🧪 Running Automated Tests

A comprehensive pytest test suite tests the health endpoints, vehicle detection, line-crossing logic, congestion estimation, and PDF/CSV report generation:

```bash
backend\venv\Scripts\pytest -v
```

All 6 core verification suites will run and report status:
- `test_health_endpoint` (PASSED)
- `test_congestion_estimator` (PASSED)
- `test_tracker_and_line_counter` (PASSED)
- `test_signal_adaptive_algorithm` (PASSED)
- `test_image_detection_endpoint` (PASSED)
- `test_report_generation` (PASSED)

---

## 🐳 Docker Deployment

To launch the entire platform inside isolated Docker containers:

```bash
docker-compose up --build -d
```
- Frontend will be accessible at: `http://localhost:3000`
- AI Backend will be accessible at: `http://localhost:8000`

---

## 🌟 Signature Unique Features

1. **Recruiter Mode**: Toggleable on `/project` to disable decorative animations and present a concise technical digest of engineering decisions, benchmarks, and architectural trade-offs.
2. **Command Palette**: Press `Ctrl + K` or `Cmd + K` anywhere on the website to instantly search and jump to any module.
3. **Traffic DNA™**: Multi-axis radar fingerprint analyzing vehicle distribution, directional symmetry, peak intensity, and flow stability.
4. **Explainable Congestion**: Transparent formula combining 60% spatial surface occupancy and 40% monitored vehicle density with no unexplained scores.
5. **Conflict-Free Smart Signal**: Adaptive Webster cycle calculator ensuring conflicting movements never receive green signals simultaneously.

---

## 🔒 Security & Privacy Notice
VisionFlow AI is engineered with strict ethical AI safeguards:
- **No Facial Recognition**: The neural network only processes vehicle bounding boxes (COCO classes 1, 2, 3, 5, 7).
- **No License Plate Recognition (ANPR)**: No personal driver identities or plates are captured.
- **Client-Controlled Camera Access**: The webcam module requires explicit user permission and stops all hardware tracks immediately when navigating away.

---

## 🎓 Academic Attribution
- **Developer**: Chandhru M (Computer Science Engineering)
- **Institution**: Sri Krishna College of Technology (SKCT), Coimbatore
- **Project**: VisionFlow AI — Production-Ready Intelligent Traffic Monitoring Platform
