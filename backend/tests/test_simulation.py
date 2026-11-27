import pytest
from app.simulation.sim_engine import DisasterSimulationEngine

def test_simpy_simulation_engine():
    nodes = [
        {"node_id": "zone_north_res", "name": "North Sector", "type": "evacuation_point", "capacity": 1000},
        {"node_id": "bridge_north", "name": "North Bridge", "type": "bridge", "capacity": 500},
        {"node_id": "road_arterial_north", "name": "Route 9", "type": "road", "capacity": 600},
        {"node_id": "hosp_central", "name": "Central Hospital", "type": "hospital", "capacity": 200},
        {"node_id": "shelter_east", "name": "East Shelter", "type": "shelter", "capacity": 500},
        {"node_id": "comm_tower_north", "name": "Cellular Tower", "type": "communication_tower", "capacity": 1000}
    ]
    edges = [
        {"source": "zone_north_res", "target": "bridge_north", "type": "evacuation_path"},
        {"source": "bridge_north", "target": "road_arterial_north", "type": "evacuation_path"},
        {"source": "road_arterial_north", "target": "shelter_east", "type": "evacuation_path"},
        {"source": "road_arterial_north", "target": "hosp_central", "type": "casualty_transfer"}
    ]

    # Inject failures: bridge_north blocked, hosp_central unavailable, comm_tower disabled
    failures = [
        {"node_id": "bridge_north", "failure_type": "blocked", "severity": 1.0},
        {"node_id": "hosp_central", "failure_type": "unavailable", "severity": 1.0},
        {"node_id": "comm_tower_north", "failure_type": "disabled", "severity": 1.0}
    ]

    engine = DisasterSimulationEngine(
        nodes=nodes,
        edges=edges,
        evacuee_population=1000,
        available_ambulances=50,
        failures=failures,
        time_horizon_min=180
    )

    results = engine.run()
    assert results["total_evacuees"] == 1000
    assert results["stranded_count"] > 0
    assert results["hospital_unserved"] == 140
    assert results["comm_availability_pct"] == 0.0
    assert len(results["events"]) > 0
    assert len(results["time_series_data"]) > 0
