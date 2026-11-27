export type NodeType =
  | 'hospital'
  | 'shelter'
  | 'bridge'
  | 'road'
  | 'control_center'
  | 'power_station'
  | 'communication_tower'
  | 'ambulance_station'
  | 'evacuation_point';

export type NodeStatus = 'operational' | 'warning' | 'failed' | 'critical';

export interface NodeItem {
  node_id: string;
  name: string;
  type: NodeType;
  status: NodeStatus;
  capacity: number;
  current_load: number;
  coordinates?: { x: number; y: number };
  details?: Record<string, any>;
}

export interface EdgeItem {
  source: string;
  target: string;
  type: string;
  distance_km: number;
  bandwidth?: number;
  weight?: number;
  is_active?: boolean;
}

export interface GraphMetrics {
  total_nodes: number;
  total_edges: number;
  degree_centrality: Record<string, number>;
  betweenness_centrality: Record<string, number>;
  articulation_points: string[];
  critical_bridges: string[];
  connected_components: number;
  isolated_nodes: string[];
}

export interface GraphResponse {
  plan_id: number;
  nodes: NodeItem[];
  edges: EdgeItem[];
  metrics: GraphMetrics;
}

export interface PlanSummary {
  id: number;
  title: string;
  filename?: string;
  file_size_kb: number;
  status: string;
  created_at: string;
  compiled_at?: string;
  node_count: number;
  edge_count: number;
}

export interface FailureInjection {
  node_id: string;
  failure_type: string;
  severity: number;
  reason?: string;
}

export interface SimulationEvent {
  timestamp_min: number;
  event_type: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | string;
  affected_nodes?: string[];
}

export interface TimeSeriesPoint {
  time_min: number;
  evacuated: number;
  stranded: number;
  east_shelter_load: number;
  west_shelter_load: number;
  hospital_intake: number;
  hospital_unserved: number;
  comm_availability: number;
}

export interface SimulationRunResponse {
  run_id: number;
  plan_id: number;
  disaster_type: string;
  status: string;
  total_evacuees: number;
  evacuated_count: number;
  stranded_count: number;
  hospital_intake: number;
  hospital_unserved: number;
  evacuation_time_min: number;
  comm_availability_pct: number;
  active_bottlenecks: string[];
  injected_failures: FailureInjection[];
  events: SimulationEvent[];
  time_series_data: TimeSeriesPoint[];
  summary_metrics: Record<string, any>;
}

export interface DiagnosticItem {
  id?: number;
  error_code: string;
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  affected_infrastructure: string[];
  root_cause: string;
  impact: string;
  suggested_correction: string;
  auto_fix_available: boolean;
}

export interface DiagnosticsResponse {
  run_id: number;
  total_errors: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  auto_fix_available_count: number;
  diagnostics: DiagnosticItem[];
}

export interface OptimizationComparisonRow {
  problem: string;
  original_plan: string;
  optimized_plan: string;
  benefit: string;
}

export interface OptimizationResponse {
  run_id: number;
  status: string;
  solver_name: string;
  comparison_table: OptimizationComparisonRow[];
  rerouted_paths: Record<string, any>;
  ambulance_reallocations: Record<string, any>;
  shelter_reallocations: Record<string, any>;
  communication_fallbacks: Record<string, any>;
  metrics_improvement: Record<string, any>;
  status_logs: string[];
}

export interface ReportResponse {
  report_id: number;
  plan_id: number;
  title: string;
  compilation_status: string;
  pdf_url?: string;
  markdown_content: string;
  structured_json: Record<string, any>;
  created_at: string;
}

export interface DashboardOverview {
  project_name: string;
  current_plan_id: number;
  current_plan_title: string;
  compilation_status: string;
  summary_cards: {
    total_nodes: number;
    critical_dependencies: number;
    identified_vulnerabilities: number;
    active_scenarios: number;
    optimization_recommendations: number;
    plan_compilation_status: string;
  };
  risk_distribution: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  system_health: {
    roads_and_bridges: { status: string; operational_count: number; total_count: number };
    hospitals: { status: string; operational_count: number; total_count: number };
    shelters: { status: string; operational_count: number; total_count: number };
    power_infrastructure: { status: string; operational_count: number; total_count: number };
    communication_networks: { status: string; operational_count: number; total_count: number };
  };
  recent_activity: Array<{ type: string; text: string }>;
  latest_run_id?: number;
}
