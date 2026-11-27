from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.demo_service import execute_full_flood_demo

router = APIRouter(prefix="/api/demo", tags=["Signature Demo Runner"])

@router.post("/flood")
def run_live_flood_demo(db: Session = Depends(get_db)):
    """
    Executes the signature live flood demo from end-to-end:
    - Seeds Urban Flood plan
    - Computes NetworkX graph metrics
    - Injects 3 critical failures (North Bridge, Central Hospital, Cellular 0%)
    - Simulates evacuation via SimPy
    - Synthesizes compiler diagnostics (<ERROR 001>, <ERROR 002>, <ERROR 003>, <WARNING 004>)
    - Runs OR-Tools optimization engine
    - Generates Resilient Emergency Plan & PDF report
    """
    result = execute_full_flood_demo(db)
    return result
