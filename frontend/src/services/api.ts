import {
  DashboardOverview,
  PlanSummary,
  GraphResponse,
  SimulationRunResponse,
  DiagnosticsResponse,
  OptimizationResponse,
  ReportResponse
} from '../types';

const API_BASE = '/api';

export const api = {
  // Health
  getHealth: async () => {
    const res = await fetch(`${API_BASE}/health`);
    return res.json();
  },

  // Dashboard Overview
  getDashboardOverview: async (): Promise<DashboardOverview> => {
    const res = await fetch(`${API_BASE}/dashboard/overview`);
    if (!res.ok) throw new Error('Failed to load dashboard overview');
    return res.json();
  },

  // Plans
  getPlans: async (): Promise<PlanSummary[]> => {
    const res = await fetch(`${API_BASE}/plans`);
    if (!res.ok) throw new Error('Failed to fetch plans');
    return res.json();
  },

  getPlan: async (planId: number) => {
    const res = await fetch(`${API_BASE}/plans/${planId}`);
    if (!res.ok) throw new Error('Failed to fetch plan detail');
    return res.json();
  },

  uploadPlan: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/plans/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Upload failed');
    }
    return res.json();
  },

  loadSamplePlan: async () => {
    const res = await fetch(`${API_BASE}/plans/load-sample`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to load sample plan');
    return res.json();
  },

  compilePlan: async (planId: number) => {
    const res = await fetch(`${API_BASE}/plans/${planId}/compile`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Compilation failed');
    return res.json();
  },

  // Knowledge Graph
  getGraph: async (planId: number): Promise<GraphResponse> => {
    const res = await fetch(`${API_BASE}/graph/${planId}`);
    if (!res.ok) throw new Error('Failed to fetch graph data');
    return res.json();
  },

  // Simulation
  getScenarios: async () => {
    const res = await fetch(`${API_BASE}/simulation/scenarios`);
    if (!res.ok) throw new Error('Failed to fetch scenarios');
    return res.json();
  },

  runSimulation: async (params: {
    plan_id: number;
    scenario_name: string;
    disaster_type: string;
    evacuee_population: number;
    available_ambulances: number;
    failures: Array<{ node_id: string; failure_type: string; severity: number; reason?: string }>;
    time_horizon_min?: number;
  }): Promise<SimulationRunResponse> => {
    const res = await fetch(`${API_BASE}/simulation/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) throw new Error('Simulation failed');
    return res.json();
  },

  getSimulation: async (runId: number): Promise<SimulationRunResponse> => {
    const res = await fetch(`${API_BASE}/simulation/${runId}`);
    if (!res.ok) throw new Error('Failed to fetch simulation');
    return res.json();
  },

  // Diagnostics
  getDiagnostics: async (runId: number, severity?: string): Promise<DiagnosticsResponse> => {
    const url = severity && severity !== 'ALL'
      ? `${API_BASE}/diagnostics/${runId}?severity=${severity}`
      : `${API_BASE}/diagnostics/${runId}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch diagnostics');
    return res.json();
  },

  // Optimization
  runOptimization: async (runId: number): Promise<OptimizationResponse> => {
    const res = await fetch(`${API_BASE}/optimization/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ run_id: runId }),
    });
    if (!res.ok) throw new Error('Optimization failed');
    return res.json();
  },

  // Reports
  generateReport: async (planId: number): Promise<ReportResponse> => {
    const res = await fetch(`${API_BASE}/reports/generate/${planId}`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Report generation failed');
    return res.json();
  },

  getLatestReport: async (planId: number): Promise<ReportResponse> => {
    const res = await fetch(`${API_BASE}/reports/latest/${planId}`);
    if (!res.ok) throw new Error('No report found');
    return res.json();
  },

  // Live Flood Demo
  runLiveFloodDemo: async () => {
    const res = await fetch(`${API_BASE}/demo/flood`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Live Flood Demo failed');
    return res.json();
  },
};
