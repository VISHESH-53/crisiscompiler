import json
import datetime
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.config import SAMPLE_DATA_DIR
from app.models.models import (
    EmergencyPlan, InfrastructureNode, InfrastructureEdge,
    SimulationRun, SimulationEvent, CompilerDiagnostic, OptimizationResult, GeneratedReport
)
from app.knowledge_graph.graph_builder import build_networkx_graph
from app.knowledge_graph.graph_analyzer import analyze_infrastructure_graph
from app.simulation.sim_engine import DisasterSimulationEngine
from app.diagnostics.compiler_diagnostics import generate_compiler_diagnostics
from app.optimization.ortools_optimizer import optimize_emergency_response
from app.reports.plan_generator import generate_resilient_plan_document

def load_or_seed_sample_plan(db: Session) -> EmergencyPlan:
    """Loads the sample flood scenario from JSON and ensures it is in DB as a compiled plan."""
    sample_file = SAMPLE_DATA_DIR / "flood_scenario.json"
    with open(sample_file, "r", encoding="utf-8") as f:
        data = json.load(f)

    # Check if existing sample plan in DB
    existing_plan = db.query(EmergencyPlan).filter(EmergencyPlan.title == data["name"]).first()
    if existing_plan:
        return existing_plan

    # Create new plan
    plan = EmergencyPlan(
        title=data["name"],
        filename="urban_flood_emergency_plan.pdf",
        file_size_kb=245.8,
        status="compiled",
        raw_text=data.get("description", ""),
        extracted_data=data,
        compilation_metadata={
            "compiler_version": "CRISISCOMPILER v2.4-IDEATHON",
            "extraction_nodes": len(data.get("nodes", [])),
            "extraction_edges": len(data.get("edges", [])),
            "identified_critical_corridor": "North Bridge -> Route 9 Highway"
        },
        compiled_at=datetime.datetime.utcnow()
    )
    db.add(plan)
    db.flush()

    # Seed nodes
    for n in data.get("nodes", []):
        node = InfrastructureNode(
            plan_id=plan.id,
            node_id=n.get("id"),
            name=n.get("name"),
            type=n.get("type"),
            status=n.get("status", "operational"),
            capacity=n.get("capacity", 0),
            current_load=n.get("current_load", 0),
            coordinates_json=n.get("coordinates"),
            details=n
        )
        db.add(node)

    # Seed edges
    for e in data.get("edges", []):
        edge = InfrastructureEdge(
            plan_id=plan.id,
            source=e.get("source"),
            target=e.get("target"),
            edge_type=e.get("type"),
            distance_km=float(e.get("distance_km", 1.0)),
            bandwidth=float(e.get("bandwidth", 100.0)),
            weight=float(e.get("weight", 1.0)),
            is_active=True
        )
        db.add(edge)

    db.commit()
    db.refresh(plan)
    return plan


def execute_full_flood_demo(db: Session) -> Dict[str, Any]:
    """
    Executes the entire end-to-end pipeline automatically:
    1. Load/seed signature Urban Flood Plan
    2. Build NetworkX Knowledge Graph & compute metrics
    3. Run SimPy discrete event simulation with 3 injected failures
    4. Synthesize Compiler Diagnostics (<ERROR 001>, <ERROR 002>, <ERROR 003>, <WARNING 004>)
    5. Run Google OR-Tools optimization engine
    6. Generate Resilient Emergency Plan & PDF report
    7. Persist to SQLite/PostgreSQL
    """
    plan = load_or_seed_sample_plan(db)

    # Retrieve nodes & edges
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

    # 1. Graph Analysis
    G = build_networkx_graph(nodes_list, edges_list)
    graph_metrics = analyze_infrastructure_graph(G)

    # 2. Injected Failures
    failures = [
        {
            "node_id": "bridge_north",
            "failure_type": "blocked",
            "severity": 1.0,
            "reason": "Flash flood waters exceeded 4.5m clearance; structural compromise detected"
        },
        {
            "node_id": "hosp_central",
            "failure_type": "unavailable",
            "severity": 1.0,
            "reason": "Sub-level electrical and backup generator flooding; complete facility offline"
        },
        {
            "node_id": "comm_tower_north",
            "failure_type": "disabled",
            "severity": 1.0,
            "reason": "Main grid power severed; cellular SMS alerts availability at 0%"
        }
    ]

    # 3. SimPy Simulation
    engine = DisasterSimulationEngine(
        nodes=nodes_list,
        edges=edges_list,
        evacuee_population=1000,
        available_ambulances=50,
        failures=failures,
        time_horizon_min=180,
        random_seed=42
    )
    sim_results = engine.run()

    # Save SimulationRun
    sim_run = SimulationRun(
        plan_id=plan.id,
        scenario_id="flood_north_district",
        disaster_type="Flood",
        status="completed",
        total_evacuees=sim_results["total_evacuees"],
        evacuated_count=sim_results["evacuated_count"],
        stranded_count=sim_results["stranded_count"],
        hospital_intake=sim_results["hospital_intake"],
        hospital_unserved=sim_results["hospital_unserved"],
        evacuation_time_min=sim_results["evacuation_time_min"],
        comm_availability_pct=sim_results["comm_availability_pct"],
        active_bottlenecks=sim_results["active_bottlenecks"],
        injected_failures=failures,
        summary_metrics=sim_results["summary_metrics"],
        time_series_data=sim_results["time_series_data"]
    )
    db.add(sim_run)
    db.flush()

    # Save Events
    for ev in sim_results["events"]:
        event_model = SimulationEvent(
            run_id=sim_run.id,
            timestamp_min=float(ev["timestamp_min"]),
            event_type=ev["event_type"],
            message=ev["message"],
            severity=ev["severity"],
            affected_nodes=ev.get("affected_nodes")
        )
        db.add(event_model)

    # 4. Compiler Diagnostics
    nodes_dict = {n["node_id"]: n for n in nodes_list}
    diag_list = generate_compiler_diagnostics(graph_metrics, sim_results, nodes_dict)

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

    # 5. OR-Tools Optimization
    opt_data = optimize_emergency_response(
        nodes=nodes_list,
        edges=edges_list,
        failed_node_ids=["bridge_north", "hosp_central", "comm_tower_north"],
        evacuee_population=1000,
        available_ambulances=50,
        total_casualties=140
    )

    opt_result = OptimizationResult(
        run_id=sim_run.id,
        status=opt_data["status"],
        solver_name=opt_data["solver_name"],
        rerouted_paths=opt_data["rerouted_paths"],
        ambulance_reallocations=opt_data["ambulance_reallocations"],
        shelter_reallocations=opt_data["shelter_reallocations"],
        communication_fallbacks=opt_data["communication_fallbacks"],
        comparison_table=opt_data["comparison_table"],
        metrics_improvement=opt_data["metrics_improvement"]
    )
    db.add(opt_result)

    # 6. Generate Resilient Emergency Plan & PDF
    report_dict = generate_resilient_plan_document(
        plan_title=plan.title,
        sim_data=sim_results,
        opt_data=opt_data,
        diagnostics=diag_list,
        plan_id=plan.id
    )

    generated_report = GeneratedReport(
        plan_id=plan.id,
        run_id=sim_run.id,
        title=f"Resilient Emergency Plan - {plan.title}",
        pdf_path=report_dict["pdf_path"],
        markdown_content=report_dict["markdown_content"],
        structured_json=report_dict["structured_json"],
        compilation_status="COMPILED SUCCESSFULLY"
    )
    db.add(generated_report)
    db.commit()

    return {
        "success": True,
        "plan_id": plan.id,
        "run_id": sim_run.id,
        "report_id": generated_report.id,
        "pdf_url": f"/api/reports/{generated_report.id}/download",
        "simulation": sim_results,
        "diagnostics": diag_list,
        "optimization": opt_data,
        "graph_metrics": graph_metrics,
        "nodes": nodes_list,
        "edges": edges_list
    }
