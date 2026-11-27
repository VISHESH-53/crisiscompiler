from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field
from datetime import datetime

class NodeBase(BaseModel):
    node_id: str
    name: str
    type: str # hospital, shelter, bridge, road, control_center, power_station, communication_tower, ambulance_station, evacuation_point
    status: str = "operational" # operational, warning, failed, critical
    capacity: int = 0
    current_load: int = 0
    coordinates: Optional[Dict[str, float]] = None
    details: Optional[Dict[str, Any]] = None

class EdgeBase(BaseModel):
    source: str
    target: str
    type: str = "connection" # evacuation_path, secondary_path, casualty_transfer, dispatch_route, telecom_link, power_feed
    distance_km: float = 1.0
    bandwidth: float = 100.0
    weight: float = 1.0
    is_active: bool = True

class GraphMetrics(BaseModel):
    total_nodes: int
    total_edges: int
    degree_centrality: Dict[str, float]
    betweenness_centrality: Dict[str, float]
    articulation_points: List[str]
    critical_bridges: List[str]
    connected_components: int
    isolated_nodes: List[str]

class InfrastructureGraphResponse(BaseModel):
    plan_id: int
    nodes: List[NodeBase]
    edges: List[EdgeBase]
    metrics: GraphMetrics

class PlanSummary(BaseModel):
    id: int
    title: str
    filename: Optional[str] = None
    file_size_kb: float = 0.0
    status: str
    created_at: datetime
    compiled_at: Optional[datetime] = None
    node_count: int = 0
    edge_count: int = 0

class PlanDetailResponse(BaseModel):
    id: int
    title: str
    status: str
    raw_text: Optional[str] = None
    extracted_data: Optional[Dict[str, Any]] = None
    compilation_metadata: Optional[Dict[str, Any]] = None
    nodes: List[NodeBase] = []
    edges: List[EdgeBase] = []

class FailureInjection(BaseModel):
    node_id: str
    failure_type: str = "blocked" # blocked, unavailable, disabled, overloaded
    severity: float = 1.0 # 0.0 to 1.0
    reason: Optional[str] = None

class SimulationRunRequest(BaseModel):
    plan_id: int
    scenario_name: str = "Urban Flood Emergency"
    disaster_type: str = "Flood"
    evacuee_population: int = 1000
    available_ambulances: int = 50
    failures: List[FailureInjection] = []
    time_horizon_min: int = 180
    random_seed: Optional[int] = 42

class SimulationEventItem(BaseModel):
    timestamp_min: float
    event_type: str
    message: str
    severity: str
    affected_nodes: Optional[List[str]] = None

class SimulationRunResponse(BaseModel):
    run_id: int
    plan_id: int
    disaster_type: str
    status: str
    total_evacuees: int
    evacuated_count: int
    stranded_count: int
    hospital_intake: int
    hospital_unserved: int
    evacuation_time_min: float
    comm_availability_pct: float
    active_bottlenecks: List[str]
    injected_failures: List[FailureInjection]
    events: List[SimulationEventItem]
    time_series_data: List[Dict[str, Any]]
    summary_metrics: Dict[str, Any]

class DiagnosticItem(BaseModel):
    id: Optional[int] = None
    error_code: str # ERROR 001, WARNING 004
    title: str
    severity: str # CRITICAL, HIGH, MEDIUM, LOW
    affected_infrastructure: List[str]
    root_cause: str
    impact: str
    suggested_correction: str
    auto_fix_available: bool = True

class DiagnosticsResponse(BaseModel):
    run_id: int
    total_errors: int
    critical_count: int
    high_count: int
    medium_count: int
    low_count: int
    auto_fix_available_count: int
    diagnostics: List[DiagnosticItem]

class OptimizationRequest(BaseModel):
    run_id: int
    optimize_routes: bool = True
    optimize_ambulances: bool = True
    optimize_shelters: bool = True
    optimize_communication: bool = True

class OptimizationComparisonRow(BaseModel):
    problem: str
    original_plan: str
    optimized_plan: str
    benefit: str

class OptimizationResponse(BaseModel):
    run_id: int
    status: str # optimal, feasible, infeasible
    solver_name: str
    comparison_table: List[OptimizationComparisonRow]
    rerouted_paths: Dict[str, Any]
    ambulance_reallocations: Dict[str, Any]
    shelter_reallocations: Dict[str, Any]
    communication_fallbacks: Dict[str, Any]
    metrics_improvement: Dict[str, Any]
    status_logs: List[str]

class ReportResponse(BaseModel):
    report_id: int
    plan_id: int
    title: str
    compilation_status: str
    pdf_url: Optional[str] = None
    markdown_content: str
    structured_json: Dict[str, Any]
    created_at: datetime
