from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import SimulationRun, CompilerDiagnostic
from app.schemas.schemas import DiagnosticsResponse, DiagnosticItem

router = APIRouter(prefix="/api/diagnostics", tags=["Compiler Diagnostics"])

@router.get("/{simulation_id}", response_model=DiagnosticsResponse)
def get_diagnostics(
    simulation_id: int,
    severity: Optional[str] = Query(None, description="Filter by severity: CRITICAL, HIGH, MEDIUM, LOW"),
    db: Session = Depends(get_db)
):
    run = db.query(SimulationRun).filter(SimulationRun.id == simulation_id).first()
    if not run and simulation_id == 1:
        from app.services.demo_service import execute_full_flood_demo
        demo_res = execute_full_flood_demo(db)
        run = db.query(SimulationRun).filter(SimulationRun.id == demo_res["run_id"]).first()
    if not run:
        raise HTTPException(status_code=404, detail="Simulation run not found.")

    query = db.query(CompilerDiagnostic).filter(CompilerDiagnostic.run_id == run.id)
    if severity and severity.upper() != "ALL":
        query = query.filter(CompilerDiagnostic.severity == severity.upper())

    diagnostics_db = query.all()
    all_diagnostics = db.query(CompilerDiagnostic).filter(CompilerDiagnostic.run_id == run.id).all()

    crit_cnt = sum(1 for d in all_diagnostics if d.severity == "CRITICAL")
    high_cnt = sum(1 for d in all_diagnostics if d.severity == "HIGH")
    med_cnt = sum(1 for d in all_diagnostics if d.severity == "MEDIUM")
    low_cnt = sum(1 for d in all_diagnostics if d.severity == "LOW")
    autofix_cnt = sum(1 for d in all_diagnostics if d.auto_fix_available)

    items = [
        DiagnosticItem(
            id=d.id,
            error_code=d.error_code,
            title=d.title,
            severity=d.severity,
            affected_infrastructure=d.affected_infrastructure or [],
            root_cause=d.root_cause,
            impact=d.impact,
            suggested_correction=d.suggested_correction,
            auto_fix_available=d.auto_fix_available
        )
        for d in diagnostics_db
    ]

    return DiagnosticsResponse(
        run_id=run.id,
        total_errors=len(all_diagnostics),
        critical_count=crit_cnt,
        high_count=high_cnt,
        medium_count=med_cnt,
        low_count=low_cnt,
        auto_fix_available_count=autofix_cnt,
        diagnostics=items
    )
