import networkx as nx
from typing import List, Dict, Any

def build_networkx_graph(nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]]) -> nx.Graph:
    """
    Builds an undirected or directed NetworkX graph representing the disaster infrastructure network.
    """
    G = nx.Graph()
    
    for node in nodes:
        node_id = node.get("node_id") or node.get("id")
        G.add_node(
            node_id,
            name=node.get("name", node_id),
            type=node.get("type", "unknown"),
            status=node.get("status", "operational"),
            capacity=node.get("capacity", 0),
            current_load=node.get("current_load", 0),
            coordinates=node.get("coordinates", {"x": 0, "y": 0}),
            description=node.get("description", "")
        )
        
    for edge in edges:
        u = edge.get("source")
        v = edge.get("target")
        if u and v:
            G.add_edge(
                u,
                v,
                type=edge.get("type", "connection"),
                distance_km=float(edge.get("distance_km", 1.0)),
                weight=float(edge.get("weight", edge.get("distance_km", 1.0))),
                bandwidth=float(edge.get("bandwidth", 100.0)),
                is_active=bool(edge.get("is_active", True))
            )
            
    return G
