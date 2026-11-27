# CRISISCOMPILER
> **Debug the Plan Before the Crisis Hits.**  
> *Prototype for TECHFUSION – IDEATHON 2026*

CRISISCOMPILER functions like a software compiler, but instead of compiling computer source code, it compiles **municipal emergency response plans**.

It ingests emergency plan PDFs, extracts critical infrastructure entities, synthesizes a computable topological knowledge graph, stresses the network with SimPy discrete-event disaster physics, detects critical bottlenecks and single points of failure, and utilizes Google OR-Tools optimization to automatically compile an improved, resilient emergency plan.

```
EMERGENCY PLAN PDF ──► AI/PDF EXTRACTION ──► TOPOLOGICAL GRAPH (NetworkX) ──► DISASTER SIMULATION (SimPy) ──► COMPILER DIAGNOSTICS ──► OR-TOOLS OPTIMIZATION ──► RESILIENT COMPILED PLAN
```

---

## 1. System Architecture & Tech Stack

| Layer | Technologies | Purpose |
|---|---|---|
| **Frontend** | React 18, TypeScript, Tailwind CSS, Recharts, Lucide Icons | Enterprise IDE-grade disaster intelligence platform |
| **Backend** | Python 3.10, FastAPI, Pydantic v2, SQLAlchemy, Uvicorn | High-performance RESTful API & simulation engine |
| **Document Intelligence** | PyPDF, PDFPlumber, Structured Heuristics + Gemini Fallback | PDF text, tabular asset extraction, & protocol parsing |
| **Knowledge Graph** | NetworkX | Centrality metrics, articulation cut vertices, bottleneck analysis |
| **Disaster Simulation** | SimPy | Discrete-event queuing, cascading failures, evacuation flows |
| **Mathematical Optimization** | Google OR-Tools (Linear Programming) | Multi-commodity flow rerouting, casualty & shelter allocation |
| **Report Generation** | ReportLab, JSON Schema | Automated compilation report & downloadable PDF generation |
| **Database** | SQLite (development) / PostgreSQL (production) | Complete audit log of runs, events, diagnostics, & plans |

---

## 2. Core Modules

1. **Emergency Intelligence Dashboard (`/dashboard`)**
   - Live summary metrics: Total Nodes, Cut Vertices, Identified Vulnerabilities, Active Scenarios, Auto-Fix Recommendations.
   - Interactive mini-network preview.
   - Risk distribution donut chart (Critical, High, Medium, Low).
   - Real-time Subsystem Health matrix (Roads/bridges, Hospitals, Shelters, Power, Telecom).
   - Event activity terminal displaying real-time compiler logs.
   - One-click **`[ RUN LIVE FLOOD DEMO ]`** launch banner.

2. **Plan Compiler (`/compiler`)**
   - Drag & drop PDF upload or sample emergency plan loader.
   - Live document text and entity JSON preview.
   - Authentic 5-step compilation pipeline:
     - `STEP 1`: PyPDF / PDFPlumber text extraction.
     - `STEP 2`: Structured entity recognition (bridges, hospitals, shelters, capacities).
     - `STEP 3`: Protocol and single-point-of-failure analysis.
     - `STEP 4`: NetworkX graph synthesis.
     - `STEP 5`: Compilation report & pre-flight constraint verification.

3. **Infrastructure Knowledge Graph (`/graph`)**
   - Interactive SVG/Canvas network visualization with pan, zoom, and node inspection.
   - Visual state indicators: Operational (Green), Warning/Loaded (Amber), Failed/Blocked (Red), Critical (Blue).
   - Degree centrality and betweenness centrality calculated for every node.
   - Real-time detection and highlighting of critical **articulation points** (cut vertices).
   - Color legend and node type filtering.

4. **Disaster Simulator (`/simulator`)**
   - SimPy discrete-event simulation engine with 180-minute planning horizon.
   - Scenarios: Urban Flood, Earthquake, Cyclone, Urban Fire, Power Grid Failure, Comm Core Outage, Custom.
   - Failure injection controls: Block North Bridge, Disable Central Hospital, Set Cellular to 0%, Disable Power Substation, population slider (200–2,500).
   - Output metrics: Stranded citizens, unserved casualties, alert availability, shelter loads.
   - Time-series evacuation vs. stranded dynamics chart and hospital admissions chart.

5. **Error Analyzer (`/diagnostics`)**
   - IDE-grade compiler terminal output with `<ERROR 001>`, `<ERROR 002>`, `<ERROR 003>`, `<WARNING 004>`.
   - Severity filtering: All, Critical, High, Medium, Low.
   - Detailed root cause analysis, real-world impact, affected infrastructure pills, and suggested corrections.
   - Direct link to auto-fix and graph inspection.

6. **Optimization Engine (`/optimization`)**
   - Automated plan optimization powered by **Google OR-Tools**:
     - *Task A (Route Rerouting):* Activates South Bridge Bypass corridor (350 veh/hr).
     - *Task B (Casualty Allocation):* Redistributes 140 patients to Mercy General Hospital.
     - *Task C (Shelter Balancing):* Splits evacuees across East Shelter (500) and West Shelter (400).
     - *Task D (Telecom Fallback):* Deploys Tactical VHF Radio Channel 14 (156.700 MHz).
   - Transformation matrix comparing original plan weaknesses to optimized plan benefits.

7. **Compiled Resilient Plans (`/plans`)**
   - Resilient emergency response plan document preview with `[COMPILED SUCCESSFULLY]` status.
   - Before vs. After side-by-side diff.
   - One-click native **PDF download** (generated via ReportLab) and structured JSON export.

8. **Settings & Diagnostics (`/settings`)**
   - Optional Google Gemini API key configuration for LLM-based structured extraction.
   - Simulation defaults and parameters.
   - Real-time subsystem health status (FastAPI, NetworkX, SimPy, OR-Tools, SQLite, ReportLab).
   - One-click database reseed button.

---

## 3. Signature Demo Scenario — Urban Flood Emergency

Judges can run the entire demonstration with zero manual data entry:

1. Click **`[ RUN LIVE FLOOD DEMO ]`** on the top header or overview dashboard.
2. The orchestrator automatically:
   - Loads the North District Urban Flood baseline plan.
   - Synthesizes the 14-node NetworkX infrastructure graph.
   - Injects 3 simultaneous failures:
     1. North Bridge blocked (+2.4m floodwaters).
     2. Central Hospital offline (flooded generator basement).
     3. Cellular communications at 0% (grid power shorted).
   - Executes SimPy discrete-event simulation:
     - Detects 900+ stranded evacuees at North Bridge.
     - Catches 140 unserved trauma casualties rejected at Central Hospital.
     - Flags 500-person capacity deficit at East Shelter.
   - Synthesizes compiler diagnostics (`<ERROR 001>`, `<ERROR 002>`, `<ERROR 003>`, `<WARNING 004>`).
   - Executes Google OR-Tools optimization engine:
     - Reroutes traffic through South Bridge Bypass.
     - Reallocates 140 trauma casualties to Mercy General Hospital.
     - Activates Tactical VHF Radio Channel 14 failover.
     - Balances evacuees between East (500) and West (400) shelters.
   - Generates the official **Resilient Emergency Plan** PDF and structured JSON.

---

## 4. Local Quickstart Instructions

### Prerequisites
- Node.js v18+ and npm
- Python 3.10+

### Option A — One-Click Windows Launch
```cmd
cd crisiscompiler
start_app.bat
```
This automatically starts both the FastAPI backend on `http://localhost:8000` and the React frontend on `http://localhost:3000`, and opens your browser.

---

### Option B — Manual Execution

#### Step 1: Start Backend
```cmd
cd crisiscompiler/backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
API Documentation and interactive Swagger docs are live at `http://localhost:8000/docs`.

#### Step 2: Start Frontend
```cmd
cd crisiscompiler/frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your web browser.

#### Step 3: Run Unit Tests
```cmd
cd crisiscompiler/backend
venv\Scripts\python.exe run_tests.py
```

---

## 5. Deploying to Vercel

The project includes pre-configured Vercel support (`vercel.json`, `api/index.py`, `requirements.txt`, `.vercelignore`, and `/tmp` serverless storage support):

### Option A — Vercel CLI
```cmd
cd crisiscompiler
npx vercel login
npx vercel --prod
```

### Option B — GitHub + Vercel Dashboard
1. Push `crisiscompiler/` to a GitHub repository.
2. Import the repository in [vercel.com/new](https://vercel.com/new).
3. Leave the root directory as `./` (`vercel.json` builds `frontend/dist` and routes `/api/*` to `api/index.py`).
4. Optional Environment Variables:
   - `DATABASE_URL`: PostgreSQL connection string (e.g. Neon, Supabase, or Vercel Postgres) for persistent storage across serverless instances. If omitted, SQLite runs in `/tmp/crisiscompiler/crisiscompiler.db` with automatic sample scenario seeding.
   - `GEMINI_API_KEY`: Optional Gemini key for LLM-based PDF entity extraction (deterministic rule-based extraction runs automatically when unset).

---

## 6. Important Real-World Safety Disclaimer

CRISISCOMPILER is an emergency preparedness and decision-support prototype built for **TECHFUSION – IDEATHON 2026**. 
- Simulated metrics are mathematical outputs of SimPy discrete-event queue models and NetworkX topological analysis; they are not certified meteorological or geophysical disaster forecasts.
- Optimization outputs are recommendations to assist disaster preparedness planning and must undergo human review and official ratification by civil protection authorities prior to deployment.
