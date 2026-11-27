import networkx as nx
from typing import Dict, Any, List

def analyze_infrastructure_graph(G: nx.Graph) -> Dict[str, Any]:
    """
    Computes rigorous graph-theoretic metrics on the emergency infrastructure network.
    """
    total_nodes = G.number_of_nodes()
    total_edges = G.number_of_edges()

    if total_nodes == 0:
        return {
            "total_nodes": 0,
            "total_edges": 0,
            "degree_centrality": {},
            "betweenness_centrality": {},
            "articulation_points": [],
            "critical_bridges": [],
            "connected_components": 0,
            "isolated_nodes": []
        }

    # Centrality metrics
    deg_centrality = nx.degree_centrality(G)
    bet_centrality = nx.betweenness_centrality(G, weight="weight")

    # Topological vulnerabilities
    try:
        articulation_pts = list(nx.articulation_points(G))
    except Exception:
        articulation_pts = []

    try:
        bridges_list = [f"{u} <-> {v}" for u, v in nx.bridges(G)]
    except Exception:
        bridges_list = []

    # Connected components
    components = list(nx.connected_components(G))
    num_components = len(components)

    # Isolated nodes
    isolated = [n for n, d in G.degree() if d == 0]

    # Format centrality values to 4 decimal places
    deg_formatted = {k: round(v, 4) for k, v in deg_centrality.items()}
    bet_formatted = {k: round(v, 4) for k, v in bet_centrality.items()}

    return {
        "total_nodes": total_nodes,
        "total_edges": total_edges,
        "degree_centrality": deg_formatted,
        "betweenness_centrality": bet_formatted,
        "articulation_points": articulation_pts,
        "critical_bridges": bridges_list,
        "connected_components": num_components,
        "isolated_nodes": isolated
    }


def find_alternative_paths(G: nx.Graph, source: str, target: str, blocked_nodes: List[str] = None) -> List[List[str]]:
    """
    Finds alternative shortest evacuation paths avoiding blocked or failed nodes.
    """
    blocked_nodes = blocked_nodes or []
    subgraph = G.copy()
    
    # Remove blocked nodes
    for b in blocked_nodes:
        if subgraph.has_node(b):
            subgraph.remove_node(b)
            
    if not subgraph.has_node(source) or not subgraph.has_node(target):
        return []
        
    try:
        # Get up to 3 shortest simple paths
        paths = list(nx.shortest_simple_paths(subgraph, source, target, weight="weight"))
        return paths[:3]
    except (nx.NetworkXNoPath, nx.NodeNotFound):
        return []
