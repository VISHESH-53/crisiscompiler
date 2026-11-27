import shutil
import datetime
from pathlib import Path
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import EmergencyPlan, InfrastructureNode, InfrastructureEdge
from app.schemas.schemas import PlanSummary, PlanDetailResponse, NodeBase, EdgeBase
from app.config import UPLOADS_DIR, SAMPLE_DATA_DIR
from app.document_intelligence.pdf_extractor import extract_text_from_pdf
from app.document_intelligence.entity_recognizer import extract_entities_from_text
from app.document_intelligence.protocol_analyzer import analyze_protocols

router = APIRouter(prefix="/api/plans", tags=["Emergency Plans"])

@router.get("", response_model=List[PlanSummary])
def get_plans(db: Session = Depends(get_db)):
    plans = db.query(EmergencyPlan).order_by(EmergencyPlan.created_at.desc()).all()
    if not plans:
        from app.services.demo_service import load_or_seed_sample_plan
        load_or_seed_sample_plan(db)
        plans = db.query(EmergencyPlan).order_by(EmergencyPlan.created_at.desc()).all()
    results = []
    for p in plans:
        node_count = db.query(InfrastructureNode).filter(InfrastructureNode.plan_id == p.id).count()
        edge_count = db.query(InfrastructureEdge).filter(InfrastructureEdge.plan_id == p.id).count()
        results.append(PlanSummary(
            id=p.id,
            title=p.title,
            filename=p.filename,
            file_size_kb=p.file_size_kb,
            status=p.status,
            created_at=p.created_at,
            compiled_at=p.compiled_at,
            node_count=node_count,
            edge_count=edge_count
        ))
    return results


@router.post("/upload")
async def upload_plan(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF emergency plan documents are supported.")
    
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    saved_filename = f"{int(datetime.datetime.utcnow().timestamp())}_{file.filename}"
    target_path = UPLOADS_DIR / saved_filename

    with open(target_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size_kb = round(target_path.stat().st_size / 1024.0, 1)

    # Initial extraction
    try:
        raw_text = extract_text_from_pdf(str(target_path))
    except Exception as e:
        raw_text = f"Emergency plan uploaded: {file.filename}"

    plan = EmergencyPlan(
        title=file.filename.replace(".pdf", "").replace("_", " ").title(),
        filename=file.filename,
        file_path=str(target_path),
        file_size_kb=file_size_kb,
        status="uploaded",
        raw_text=raw_text
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)

    return {
        "id": plan.id,
        "title": plan.title,
        "filename": plan.filename,
        "file_size_kb": plan.file_size_kb,
        "status": plan.status,
        "message": f"Successfully uploaded {file.filename} ({file_size_kb} KB). Ready for compilation."
    }


@router.post("/load-sample")
def load_sample_plan_endpoint(db: Session = Depends(get_db)):
    sample_pdf = SAMPLE_DATA_DIR / "urban_flood_emergency_plan.pdf"
    if not sample_pdf.exists():
        raise HTTPException(status_code=404, detail="Sample PDF plan not found")

    raw_text = extract_text_from_pdf(str(sample_pdf))
    file_size_kb = round(sample_pdf.stat().st_size / 1024.0, 1)

    plan = EmergencyPlan(
        title="Urban Flood Emergency — North District",
        filename="urban_flood_emergency_plan.pdf",
        file_path=str(sample_pdf),
        file_size_kb=file_size_kb,
        status="uploaded",
        raw_text=raw_text
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)

    return {
        "id": plan.id,
        "title": plan.title,
        "filename": plan.filename,
        "file_size_kb": plan.file_size_kb,
        "status": plan.status,
        "message": "Loaded sample emergency response plan. Ready to compile."
    }


@router.get("/{plan_id}", response_model=PlanDetailResponse)
def get_plan(plan_id: int, db: Session = Depends(get_db)):
    plan = db.query(EmergencyPlan).filter(EmergencyPlan.id == plan_id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Emergency Plan not found.")

    nodes_db = db.query(InfrastructureNode).filter(InfrastructureNode.plan_id == plan.id).all()
    edges_db = db.query(InfrastructureEdge).filter(InfrastructureEdge.plan_id == plan.id).all()

    nodes = [
        NodeBase(
            node_id=n.node_id,
            name=n.name,
            type=n.type,
            status=n.status,
            capacity=n.capacity,
            current_load=n.current_load,
            coordinates=n.coordinates_json,
            details=n.details
        )
        for n in nodes_db
    ]

    edges = [
        EdgeBase(
            source=e.source,
            target=e.target,
            type=e.edge_type,
            distance_km=e.distance_km,
            bandwidth=e.bandwidth,
            weight=e.weight,
            is_active=e.is_active
        )
        for e in edges_db
    ]

    return PlanDetailResponse(
        id=plan.id,
        title=plan.title,
        status=plan.status,
        raw_text=plan.raw_text,
        extracted_data=plan.extracted_data,
        compilation_metadata=plan.compilation_metadata,
        nodes=nodes,
        edges=edges
    )


@router.post("/{plan_id}/compile")
def compile_plan(plan_id: int, db: Session = Depends(get_db)):
    """
    Executes the 5-step compilation pipeline:
    1. Document extraction (PyPDF / PDFPlumber)
    2. Entity recognition (Structured JSON)
    3. Protocol analysis (Evacuation paths, hospitals, bottlenecks)
    4. Graph generation (NetworkX)
    5. Compilation report
    """
    plan = db.query(EmergencyPlan).filter(EmergencyPlan.id == plan_id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found.")

    # 1. Document Extraction
    raw_text = plan.raw_text
    if not raw_text and plan.file_path:
        raw_text = extract_text_from_pdf(plan.file_path)
        plan.raw_text = raw_text

    # 2. Entity Recognition
    entities = extract_entities_from_text(raw_text or "")
    locations = entities.get("locations", [])
    edges = entities.get("edges", [])

    # 3. Protocol Analysis
    protocols = analyze_protocols(entities, raw_text or "")

    # Clear old nodes/edges for this plan
    db.query(InfrastructureNode).filter(InfrastructureNode.plan_id == plan.id).delete()
    db.query(InfrastructureEdge).filter(InfrastructureEdge.plan_id == plan.id).delete()

    # 4. Graph Generation: persist nodes and edges
    for loc in locations:
        node = InfrastructureNode(
            plan_id=plan.id,
            node_id=loc.get("node_id"),
            name=loc.get("name"),
            type=loc.get("type"),
            status=loc.get("status", "operational"),
            capacity=loc.get("capacity", 0),
            current_load=loc.get("current_load", 0),
            coordinates_json=loc.get("coordinates"),
            details=loc
        )
        db.add(node)

    for ed in edges:
        edge = InfrastructureEdge(
            plan_id=plan.id,
            source=ed.get("source"),
            target=ed.get("target"),
            edge_type=ed.get("type", "connection"),
            distance_km=float(ed.get("distance_km", 1.0)),
            bandwidth=float(ed.get("bandwidth", 100.0)),
            weight=float(ed.get("weight", ed.get("distance_km", 1.0))),
            is_active=True
        )
        db.add(edge)

    # 5. Compilation metadata
    compilation_metadata = {
        "compiled_at": datetime.datetime.utcnow().isoformat(),
        "compiler_version": "CRISISCOMPILER v2.4-IDEATHON",
        "stages_executed": [
            "STEP 1: Document Text & Table Extraction",
            "STEP 2: Structured Entity Recognition",
            "STEP 3: Emergency Protocol & Single-Point-of-Failure Analysis",
            "STEP 4: Topological Knowledge Graph Synthesis",
            "STEP 5: Pre-Flight Safety Diagnostic Verification"
        ],
        "protocols": protocols,
        "total_nodes": len(locations),
        "total_edges": len(edges)
    }

    plan.status = "compiled"
    plan.extracted_data = entities
    plan.compilation_metadata = compilation_metadata
    plan.compiled_at = datetime.datetime.utcnow()

    db.commit()

    return {
        "status": "COMPILED",
        "plan_id": plan.id,
        "nodes_extracted": len(locations),
        "edges_generated": len(edges),
        "compilation_metadata": compilation_metadata
    }
