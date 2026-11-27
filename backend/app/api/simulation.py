from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import EmergencyPlan, InfrastructureNode, InfrastructureEdge, SimulationRun, SimulationEvent, CompilerDiagnostic
from app.schemas.schemas import SimulationRunRequest, SimulationRunResponse, SimulationEventItem, FailureInjection
from app.simulation.sim_engine import DisasterSimulationEngine
from app.simulation.scenarios import SCENARIO_TEMPLATES
from app.knowledge_graph.graph_builder import build_networkx_graph
from app.knowledge_graph.graph_analyzer import analyze_infrastructure_graph
from app.diagnostics.compiler_diagnostics import generate_compiler_diagnostics

router = APIRouter(prefix="/api/simulation", tags=["Disaster Stress Testing"])

@router.get("/scenarios")
def get_scenarios():
    return SCENARIO_TEMPLATES


@router.post("/run", response_model=SimulationRunResponse)
def run_simulation(req: SimulationRunRequest, db: Session = Depends(get_db)):
    plan = db.query(EmergencyPlan).filter(EmergencyPlan.id == req.plan_id).first()
    if not plan and req.plan_id == 1:
        from app.services.demo_service import load_or_seed_sample_plan
        plan = load_or_seed_sample_plan(db)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found.")

    nodes_db = db.query(InfrastructureNode).filter(InfrastructureNode.plan_id == plan.id).all()
    edges_db = db.query(InfrastructureEdge).filter(InfrastructureEdge.plan_id == plan.id).all()

    nodes_list = [
        {
            "node_id": n.node_id,
            "name": n.name,
            "type": n.type,
            "status": n.status,
            "capacity": n.capacity,
            "current_load": n.current_load,
            "coordinates": n.coordinates_json or {"x": 100, "y": 100},
            "description": n.details.get("description", "") if n.details else ""
        }
        for n in nodes_db
    ]

    edges_list = [
        {
            "source": e.source,
            "target": e.target,
            "type": e.edge_type,
            "distance_km": e.distance_km,
            "weight": e.weight,
            "bandwidth": e.bandwidth,
            "is_active": e.is_active
        }
        for e in edges_db
    ]

    failures_dict = [f.dict() for f in req.failures]

    engine = DisasterSimulationEngine(
        nodes=nodes_list,
        edges=edges_list,
        evacuee_population=req.evacuee_population,
        available_ambulances=req.available_ambulances,
        failures=failures_dict,
        time_horizon_min=req.time_horizon_min,
        random_seed=req.random_seed or 42
    )
    results = engine.run()

    # Save to database
    sim_run = SimulationRun(
        plan_id=plan.id,
        scenario_id=req.scenario_name.lower().replace(" ", "_"),
        disaster_type=req.disaster_type,
        status="completed",
        total_evacuees=results["total_evacuees"],
        evacuated_count=results["evacuated_count"],
        stranded_count=results["stranded_count"],
        hospital_intake=results["hospital_intake"],
        hospital_unserved=results["hospital_unserved"],
        evacuation_time_min=results["evacuation_time_min"],
        comm_availability_pct=results["comm_availability_pct"],
        active_bottlenecks=results["active_bottlenecks"],
        injected_failures=failures_dict,
        summary_metrics=results["summary_metrics"],
        time_series_data=results["time_series_data"]
    )
    db.add(sim_run)
    db.flush()

    events_out = []
    for ev in results["events"]:
        event_model = SimulationEvent(
            run_id=sim_run.id,
            timestamp_min=float(ev["timestamp_min"]),
            event_type=ev["event_type"],
            message=ev["message"],
            severity=ev["severity"],
            affected_nodes=ev.get("affected_nodes")
        )
        db.add(event_model)
        events_out.append(SimulationEventItem(
            timestamp_min=float(ev["timestamp_min"]),
            event_type=ev["event_type"],
            message=ev["message"],
            severity=ev["severity"],
            affected_nodes=ev.get("affected_nodes")
        ))

    # Auto-generate diagnostics for this run
    G = build_networkx_graph(nodes_list, edges_list)
    graph_metrics = analyze_infrastructure_graph(G)
    nodes_dict = {n["node_id"]: n for n in nodes_list}
    diag_list = generate_compiler_diagnostics(graph_metrics, results, nodes_dict)

    for d in diag_list:
        diag_model = CompilerDiagnostic(
            run_id=sim_run.id,
            error_code=d["error_code"],
            title=d["title"],
            severity=d["severity"],
            affected_infrastructure=d["affected_infrastructure"],
            root_cause=d["root_cause"],
            impact=d["impact"],
            suggested_correction=d["suggested_correction"],
            auto_fix_available=d["auto_fix_available"]
        )
        db.add(diag_model)

    db.commit()

    return SimulationRunResponse(
        run_id=sim_run.id,
        plan_id=plan.id,
        disaster_type=sim_run.disaster_type,
        status=sim_run.status,
        total_evacuees=sim_run.total_evacuees,
        evacuated_count=sim_run.evacuated_count,
        stranded_count=sim_run.stranded_count,
        hospital_intake=sim_run.hospital_intake,
        hospital_unserved=sim_run.hospital_unserved,
        evacuation_time_min=sim_run.evacuation_time_min,
        comm_availability_pct=sim_run.comm_availability_pct,
        active_bottlenecks=sim_run.active_bottlenecks or [],
        injected_failures=req.failures,
        events=events_out,
        time_series_data=sim_run.time_series_data or [],
        summary_metrics=sim_run.summary_metrics or {}
    )


@router.get("/{simulation_id}", response_model=SimulationRunResponse)
def get_simulation(simulation_id: int, db: Session = Depends(get_db)):
    run = db.query(SimulationRun).filter(SimulationRun.id == simulation_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Simulation run not found.")

    events_db = db.query(SimulationEvent).filter(SimulationEvent.run_id == run.id).order_by(SimulationEvent.timestamp_min.asc()).all()

    events_out = [
        SimulationEventItem(
            timestamp_min=e.timestamp_min,
            event_type=e.event_type,
            message=e.message,
            severity=e.severity,
            affected_nodes=e.affected_nodes
        )
        for e in events_db
    ]

    failures = [FailureInjection(**f) for f in (run.injected_failures or [])]

    return SimulationRunResponse(
        run_id=run.id,
        plan_id=run.plan_id,
        disaster_type=run.disaster_type,
        status=run.status,
        total_evacuees=run.total_evacuees,
        evacuated_count=run.evacuated_count,
        stranded_count=run.stranded_count,
        hospital_intake=run.hospital_intake,
        hospital_unserved=run.hospital_unserved,
        evacuation_time_min=run.evacuation_time_min,
        comm_availability_pct=run.comm_availability_pct,
        active_bottlenecks=run.active_bottlenecks or [],
        injected_failures=failures,
        events=events_out,
        time_series_data=run.time_series_data or [],
        summary_metrics=run.summary_metrics or {}
    )
