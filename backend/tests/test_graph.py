import pytest
from app.knowledge_graph.graph_builder import build_networkx_graph
from app.knowledge_graph.graph_analyzer import analyze_infrastructure_graph, find_alternative_paths

def test_graph_builder_and_analyzer():
    nodes = [
        {"node_id": "A", "name": "Node A", "type": "evacuation_point", "capacity": 100},
        {"node_id": "B", "name": "Bridge B", "type": "bridge", "capacity": 50},
        {"node_id": "C", "name": "Hospital C", "type": "hospital", "capacity": 50},
        {"node_id": "D", "name": "Bridge D", "type": "bridge", "capacity": 50},
    ]
    edges = [
        {"source": "A", "target": "B", "distance_km": 2.0, "weight": 2.0},
        {"source": "B", "target": "C", "distance_km": 1.0, "weight": 1.0},
        {"source": "A", "target": "D", "distance_km": 4.0, "weight": 4.0},
        {"source": "D", "target": "C", "distance_km": 3.0, "weight": 3.0},
    ]

    G = build_networkx_graph(nodes, edges)
    assert G.number_of_nodes() == 4
    assert G.number_of_edges() == 4

    metrics = analyze_infrastructure_graph(G)
    assert metrics["total_nodes"] == 4
    assert metrics["connected_components"] == 1
    assert "A" in metrics["degree_centrality"]

    # Test alternative path when B is blocked
    alt_paths = find_alternative_paths(G, "A", "C", blocked_nodes=["B"])
    assert len(alt_paths) > 0
    assert alt_paths[0] == ["A", "D", "C"]
