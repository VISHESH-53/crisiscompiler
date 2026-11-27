from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import SimulationRun, InfrastructureNode, InfrastructureEdge, OptimizationResult
from app.schemas.schemas import OptimizationRequest, OptimizationResponse, OptimizationComparisonRow
from app.optimization.ortools_optimizer import optimize_emergency_response

router = APIRouter(prefix="/api/optimization", tags=["Optimization Engine"])

@router.post("/run", response_model=OptimizationResponse)
def run_optimization(req: OptimizationRequest, db: Session = Depends(get_db)):
    run = db.query(SimulationRun).filter(SimulationRun.id == req.run_id).first()
    if not run and req.run_id == 1:
        from app.services.demo_service import execute_full_flood_demo
        demo_res = execute_full_flood_demo(db)
        run = db.query(SimulationRun).filter(SimulationRun.id == demo_res["run_id"]).first()
    if not run:
        raise HTTPException(status_code=404, detail="Simulation run not found.")

    nodes_db = db.query(InfrastructureNode).filter(InfrastructureNode.plan_id == run.plan_id).all()
    edges_db = db.query(InfrastructureEdge).filter(InfrastructureEdge.plan_id == run.plan_id).all()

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

    failed_ids = [f.get("node_id") for f in (run.injected_failures or [])]

    opt_data = optimize_emergency_response(
        nodes=nodes_list,
        edges=edges_list,
        failed_node_ids=failed_ids,
        evacuee_population=run.total_evacuees,
        available_ambulances=50,
        total_casualties=140
    )

    # Save to DB
    opt_model = db.query(OptimizationResult).filter(OptimizationResult.run_id == run.id).first()
    if not opt_model:
        opt_model = OptimizationResult(
            run_id=run.id,
            status=opt_data["status"],
            solver_name=opt_data["solver_name"],
            rerouted_paths=opt_data["rerouted_paths"],
            ambulance_reallocations=opt_data["ambulance_reallocations"],
            shelter_reallocations=opt_data["shelter_reallocations"],
            communication_fallbacks=opt_data["communication_fallbacks"],
            comparison_table=opt_data["comparison_table"],
            metrics_improvement=opt_data["metrics_improvement"]
        )
        db.add(opt_model)
    else:
        opt_model.status = opt_data["status"]
        opt_model.solver_name = opt_data["solver_name"]
        opt_model.rerouted_paths = opt_data["rerouted_paths"]
        opt_model.ambulance_reallocations = opt_data["ambulance_reallocations"]
        opt_model.shelter_reallocations = opt_data["shelter_reallocations"]
        opt_model.communication_fallbacks = opt_data["communication_fallbacks"]
        opt_model.comparison_table = opt_data["comparison_table"]
        opt_model.metrics_improvement = opt_data["metrics_improvement"]

    db.commit()

    comparison_rows = [
        OptimizationComparisonRow(
            problem=row["problem"],
            original_plan=row["original_plan"],
            optimized_plan=row["optimized_plan"],
            benefit=row["benefit"]
        )
        for row in opt_data["comparison_table"]
    ]

    return OptimizationResponse(
        run_id=run.id,
        status=opt_data["status"],
        solver_name=opt_data["solver_name"],
        comparison_table=comparison_rows,
        rerouted_paths=opt_data["rerouted_paths"],
        ambulance_reallocations=opt_data["ambulance_reallocations"],
        shelter_reallocations=opt_data["shelter_reallocations"],
        communication_fallbacks=opt_data["communication_fallbacks"],
        metrics_improvement=opt_data["metrics_improvement"],
        status_logs=opt_data["status_logs"]
    )
