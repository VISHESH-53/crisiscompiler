import os
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import EmergencyPlan, SimulationRun, OptimizationResult, CompilerDiagnostic, GeneratedReport
from app.schemas.schemas import ReportResponse
from app.reports.plan_generator import generate_resilient_plan_document

router = APIRouter(prefix="/api/reports", tags=["Compiled Resilient Plans"])

@router.post("/generate/{plan_id}", response_model=ReportResponse)
def generate_plan_report(plan_id: int, db: Session = Depends(get_db)):
    plan = db.query(EmergencyPlan).filter(EmergencyPlan.id == plan_id).first()
    if not plan and plan_id == 1:
        from app.services.demo_service import execute_full_flood_demo
        execute_full_flood_demo(db)
        plan = db.query(EmergencyPlan).filter(EmergencyPlan.id == plan_id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found.")

    # Find latest simulation run
    sim_run = db.query(SimulationRun).filter(SimulationRun.plan_id == plan.id).order_by(SimulationRun.id.desc()).first()
    if not sim_run and plan_id == 1:
        from app.services.demo_service import execute_full_flood_demo
        execute_full_flood_demo(db)
        sim_run = db.query(SimulationRun).filter(SimulationRun.plan_id == plan.id).order_by(SimulationRun.id.desc()).first()
    if not sim_run:
        raise HTTPException(status_code=400, detail="Cannot generate resilient plan without executing a disaster simulation run first.")

    # Find latest optimization result
    opt_result = db.query(OptimizationResult).filter(OptimizationResult.run_id == sim_run.id).first()
    if not opt_result:
        # Run optimization automatically if not done yet
        from app.optimization.ortools_optimizer import optimize_emergency_response
        nodes_db = plan.nodes
        edges_db = plan.edges
        nodes_list = [{"node_id": n.node_id, "name": n.name, "type": n.type, "capacity": n.capacity} for n in nodes_db]
        edges_list = [{"source": e.source, "target": e.target, "type": e.edge_type, "distance_km": e.distance_km} for e in edges_db]
        failed_ids = [f.get("node_id") for f in (sim_run.injected_failures or [])]

        opt_data = optimize_emergency_response(nodes_list, edges_list, failed_ids, sim_run.total_evacuees)
    else:
        opt_data = {
            "status": opt_result.status,
            "solver_name": opt_result.solver_name,
            "rerouted_paths": opt_result.rerouted_paths,
            "ambulance_reallocations": opt_result.ambulance_reallocations,
            "shelter_reallocations": opt_result.shelter_reallocations,
            "communication_fallbacks": opt_result.communication_fallbacks,
            "comparison_table": opt_result.comparison_table,
            "metrics_improvement": opt_result.metrics_improvement
        }

    diagnostics_db = db.query(CompilerDiagnostic).filter(CompilerDiagnostic.run_id == sim_run.id).all()
    diag_list = [
        {
            "error_code": d.error_code,
            "title": d.title,
            "severity": d.severity,
            "affected_infrastructure": d.affected_infrastructure,
            "root_cause": d.root_cause,
            "impact": d.impact,
            "suggested_correction": d.suggested_correction
        }
        for d in diagnostics_db
    ]

    sim_data = {
        "stranded_count": sim_run.stranded_count,
        "evacuated_count": sim_run.evacuated_count,
        "hospital_unserved": sim_run.hospital_unserved
    }

    report_dict = generate_resilient_plan_document(
        plan_title=plan.title,
        sim_data=sim_data,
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
    db.refresh(generated_report)

    return ReportResponse(
        report_id=generated_report.id,
        plan_id=plan.id,
        title=generated_report.title,
        compilation_status=generated_report.compilation_status,
        pdf_url=f"/api/reports/{generated_report.id}/download",
        markdown_content=generated_report.markdown_content,
        structured_json=generated_report.structured_json,
        created_at=generated_report.created_at
    )


@router.get("/{report_id}/download")
def download_pdf_report(report_id: int, db: Session = Depends(get_db)):
    report = db.query(GeneratedReport).filter(GeneratedReport.id == report_id).first()
    if not report and report_id == 1:
        from app.services.demo_service import execute_full_flood_demo
        demo_res = execute_full_flood_demo(db)
        report = db.query(GeneratedReport).filter(GeneratedReport.id == demo_res["report_id"]).first()
    if not report:
        raise HTTPException(status_code=404, detail="Generated PDF report not found.")

    if not report.pdf_path or not os.path.exists(report.pdf_path):
        # Regenerate PDF on-the-fly if /tmp was cleared in serverless cold start
        from app.reports.plan_generator import _generate_pdf_report
        from app.config import GENERATED_REPORTS_DIR
        import datetime
        GENERATED_REPORTS_DIR.mkdir(parents=True, exist_ok=True)
        regenerated_path = str(GENERATED_REPORTS_DIR / f"compiled_plan_{report.plan_id}_{report.id}.pdf")
        opt_data = {"comparison_table": (report.structured_json or {}).get("comparison_table", [])}
        _generate_pdf_report(regenerated_path, report.title, datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"), opt_data, {})
        report.pdf_path = regenerated_path
        db.commit()

    return FileResponse(
        path=report.pdf_path,
        media_type="application/pdf",
        filename=os.path.basename(report.pdf_path)
    )


@router.get("/{report_id}/json")
def download_json_report(report_id: int, db: Session = Depends(get_db)):
    report = db.query(GeneratedReport).filter(GeneratedReport.id == report_id).first()
    if not report and report_id == 1:
        from app.services.demo_service import execute_full_flood_demo
        demo_res = execute_full_flood_demo(db)
        report = db.query(GeneratedReport).filter(GeneratedReport.id == demo_res["report_id"]).first()
    if not report or not report.structured_json:
        raise HTTPException(status_code=404, detail="Generated structured JSON report not found.")

    return JSONResponse(
        content=report.structured_json,
        headers={"Content-Disposition": f"attachment; filename=resilient_plan_{report_id}.json"}
    )


@router.get("/latest/{plan_id}", response_model=ReportResponse)
def get_latest_report(plan_id: int, db: Session = Depends(get_db)):
    report = db.query(GeneratedReport).filter(GeneratedReport.plan_id == plan_id).order_by(GeneratedReport.id.desc()).first()
    if not report and plan_id == 1:
        from app.services.demo_service import execute_full_flood_demo
        demo_res = execute_full_flood_demo(db)
        report = db.query(GeneratedReport).filter(GeneratedReport.id == demo_res["report_id"]).first()
    if not report:
        raise HTTPException(status_code=404, detail="No generated report found for this plan.")

    return ReportResponse(
        report_id=report.id,
        plan_id=report.plan_id,
        title=report.title,
        compilation_status=report.compilation_status,
        pdf_url=f"/api/reports/{report.id}/download",
        markdown_content=report.markdown_content,
        structured_json=report.structured_json,
        created_at=report.created_at
    )
