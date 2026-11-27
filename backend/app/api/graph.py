from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import EmergencyPlan, InfrastructureNode, InfrastructureEdge
from app.schemas.schemas import InfrastructureGraphResponse, NodeBase, EdgeBase, GraphMetrics
from app.knowledge_graph.graph_builder import build_networkx_graph
from app.knowledge_graph.graph_analyzer import analyze_infrastructure_graph
from app.services.demo_service import load_or_seed_sample_plan

router = APIRouter(prefix="/api/graph", tags=["Infrastructure Knowledge Graph"])

@router.get("/{plan_id}", response_model=InfrastructureGraphResponse)
def get_graph(plan_id: int, db: Session = Depends(get_db)):
    plan = db.query(EmergencyPlan).filter(EmergencyPlan.id == plan_id).first()
    if not plan:
        # If no plan exists yet, auto-seed sample plan so graph view is never empty
        plan = load_or_seed_sample_plan(db)

    nodes_db = db.query(InfrastructureNode).filter(InfrastructureNode.plan_id == plan.id).all()
    edges_db = db.query(InfrastructureEdge).filter(InfrastructureEdge.plan_id == plan.id).all()

    if not nodes_db:
        # Try compiling plan or seeding sample
        load_or_seed_sample_plan(db)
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

    G = build_networkx_graph(nodes_list, edges_list)
    metrics_dict = analyze_infrastructure_graph(G)

    nodes_out = [
        NodeBase(
            node_id=n["node_id"],
            name=n["name"],
            type=n["type"],
            status=n["status"],
            capacity=n["capacity"],
            current_load=n["current_load"],
            coordinates=n["coordinates"],
            details=n
        )
        for n in nodes_list
    ]

    edges_out = [
        EdgeBase(
            source=e["source"],
            target=e["target"],
            type=e["type"],
            distance_km=e["distance_km"],
            bandwidth=e["bandwidth"],
            weight=e["weight"],
            is_active=e["is_active"]
        )
        for e in edges_list
    ]

    metrics_out = GraphMetrics(
        total_nodes=metrics_dict["total_nodes"],
        total_edges=metrics_dict["total_edges"],
        degree_centrality=metrics_dict["degree_centrality"],
        betweenness_centrality=metrics_dict["betweenness_centrality"],
        articulation_points=metrics_dict["articulation_points"],
        critical_bridges=metrics_dict["critical_bridges"],
        connected_components=metrics_dict["connected_components"],
        isolated_nodes=metrics_dict["isolated_nodes"]
    )

    return InfrastructureGraphResponse(
        plan_id=plan.id,
        nodes=nodes_out,
        edges=edges_out,
        metrics=metrics_out
    )
