import pytest
from app.optimization.ortools_optimizer import optimize_emergency_response

def test_ortools_optimization():
    nodes = [
        {"node_id": "zone_north_res", "name": "North Sector", "type": "evacuation_point", "capacity": 1000},
        {"node_id": "bridge_north", "name": "North Bridge", "type": "bridge", "capacity": 500},
        {"node_id": "bridge_south", "name": "South Bridge", "type": "bridge", "capacity": 350},
        {"node_id": "hosp_central", "name": "Central Hospital", "type": "hospital", "capacity": 200},
        {"node_id": "hosp_mercy", "name": "Mercy General Hospital", "type": "hospital", "capacity": 150},
        {"node_id": "shelter_east", "name": "East Community Shelter", "type": "shelter", "capacity": 500},
        {"node_id": "shelter_west", "name": "West Civic Shelter", "type": "shelter", "capacity": 400}
    ]
    edges = [
        {"source": "zone_north_res", "target": "bridge_north", "distance_km": 3.2},
        {"source": "zone_north_res", "target": "bridge_south", "distance_km": 6.8}
    ]

    opt_res = optimize_emergency_response(
        nodes=nodes,
        edges=edges,
        failed_node_ids=["bridge_north", "hosp_central"],
        evacuee_population=1000,
        available_ambulances=50,
        total_casualties=140
    )

    assert opt_res["status"] in ["optimal", "feasible"]
    assert "South Bridge" in opt_res["rerouted_paths"]["activated_corridor"]
    assert len(opt_res["comparison_table"]) == 4
    assert opt_res["ambulance_reallocations"]["hosp_mercy"]["allocated_casualties"] == 140
    assert opt_res["shelter_reallocations"]["shelter_east"]["allocated_evacuees"] == 500
    assert opt_res["shelter_reallocations"]["shelter_west"]["allocated_evacuees"] == 400
