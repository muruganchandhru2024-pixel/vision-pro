# VisionFlow AI — System Architecture Specification

## Overview
VisionFlow AI is a high-performance computer vision platform designed for intelligent traffic monitoring, multi-object vehicle tracking, spatial congestion analysis, and adaptive traffic signal optimization.

```mermaid
graph TD
    subgraph Input_Layer ["1. Input Layer"]
        A1[Uploaded Videos MP4/AVI/MOV]
        A2[Single Images JPG/PNG]
        A3[Browser Webcam MediaDevices]
        A4[Bundled Demonstration Corridors]
    end

    subgraph Processing_Layer ["2. Processing Layer"]
        B1[OpenCV Frame Extraction]
        B2[Ultralytics YOLOv8n Inference]
        B3[Centroid & IoU Multi-Object Tracker]
    end

    subgraph Intelligence_Layer ["3. Intelligence Layer"]
        C1[Virtual Tripwire Line Counter]
        C2[Directional Sign-Transition Analyzer]
        C3[Deterministic Spatial Congestion Engine]
        C4[Gaussian Kernel Heatmap Generator]
        C5[Webster Adaptive Signal Optimizer]
    end

    subgraph Application_Layer ["4. Application Layer"]
        D1[FastAPI Asynchronous Gateway]
        D2[Background Video Worker Thread]
        D3[SQLAlchemy 2.0 ORM Engine]
        D4[SQLite / PostgreSQL Database]
        D5[ReportLab PDF & Pandas CSV Engines]
    end

    subgraph Presentation_Layer ["5. Presentation Layer"]
        E1[Next.js 16 App Router]
        E2[React Three Fiber 3D Intersection]
        E3[Recharts Telemetry & Traffic DNA]
        E4[Edge Webcam Monitoring HUD]
        E5[Adaptive Signal Timing Simulator]
    end

    A1 --> B1
    A2 --> B2
    A3 --> B2
    A4 --> B1
    B1 --> B2
    B2 --> B3
    B3 --> C1
    B3 --> C2
    B3 --> C3
    B3 --> C4
    C1 --> D3
    C2 --> D3
    C3 --> D3
    C5 --> D1
    D3 --> D4
    D4 --> D5
    D1 --> E1
    E1 --> E2
    E1 --> E3
    E1 --> E4
    E1 --> E5
```

## Hardware and Performance Characteristics
- **Inference Hardware**: PyTorch CPU with auto-fallback or CUDA GPU acceleration.
- **Backbone Network**: Ultralytics YOLOv8 nano (6.2 MB, 3.2M parameters).
- **Target Classes**: COCO IDs 1 (bicycle), 2 (car), 3 (motorcycle), 5 (bus), 7 (truck).
- **Tracking Algorithm**: Centroid distance matching coupled with intersection-over-union (IoU) state management.
- **Throughput**: ~25-35 FPS on modern GPU; ~2-5 FPS on dual-core CPU with adaptive frame sampling.
