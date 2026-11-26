# VisionFlow AI — REST API Reference

The backend exposes a fully typed REST interface built with FastAPI. All endpoints validate payloads using Pydantic schemas.

### Base URL
- Local: `http://localhost:8000/api`
- Frontend Proxy: `http://localhost:3000/api`

---

### 1. System Health
`GET /api/health`

**Response:**
```json
{
  "status": "healthy",
  "service": "VisionFlow AI",
  "version": "1.0.0",
  "device": "cpu",
  "model_version": "yolov8n.pt",
  "database": "sqlite_connected",
  "mode": "real_ai"
}
```

---

### 2. Video Analysis Sessions

#### Start Video Analysis
`POST /api/analyses`
- Form fields:
  - `file`: Video file (MP4, AVI, MOV) [Optional if `use_sample=true`]
  - `use_sample`: boolean (true to process bundled sample video)
  - `sample_name`: string (e.g., `sample_traffic.mp4`)
  - `confidence_threshold`: float (0.1 to 1.0)
  - `vehicle_classes`: comma-separated strings (`car,motorcycle,bus,truck,bicycle`)
  - `counting_line_p1_x`: float (normalized 0.0 - 1.0)
  - `counting_line_p1_y`: float (normalized 0.0 - 1.0)
  - `counting_line_p2_x`: float (normalized 0.0 - 1.0)
  - `counting_line_p2_y`: float (normalized 0.0 - 1.0)

#### List Historical Sessions
`GET /api/analyses?limit=50&status=completed`

#### Get Session Status (Polling)
`GET /api/analyses/{id}/status`

#### Get Time-Series Telemetry & Traffic DNA
`GET /api/analyses/{id}/metrics`

#### Get Annotated Video
`GET /api/analyses/{id}/output`

#### Get Spatial Heatmap
`GET /api/analyses/{id}/heatmap`

#### Cancel Active Analysis
`POST /api/analyses/{id}/cancel`

#### Delete Session & Storage
`DELETE /api/analyses/{id}`

---

### 3. Single Image & Frame Inference

#### Detect Vehicles in Image
`POST /api/detect/image` (Multipart Form File)

#### Detect Live Video Frame
`POST /api/detect/frame`
- Request body:
```json
{
  "image_base64": "data:image/jpeg;base64,...",
  "confidence_threshold": 0.35,
  "selected_classes": ["car", "motorcycle", "bus", "truck", "bicycle"]
}
```

---

### 4. Smart Signals Simulator
`POST /api/signals/recommend`
- Request body:
```json
{
  "north_demand": 45,
  "south_demand": 38,
  "east_demand": 18,
  "west_demand": 15,
  "min_green": 15,
  "max_green": 60,
  "yellow_duration": 4,
  "all_red_duration": 2
}
```

---

### 5. Report Downloads
- Download CSV Report: `GET /api/reports/{id}/csv`
- Download PDF Report: `GET /api/reports/{id}/pdf`
