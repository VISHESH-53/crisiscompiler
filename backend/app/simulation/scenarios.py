from typing import Dict, Any, List

SCENARIO_TEMPLATES: Dict[str, Dict[str, Any]] = {
    "Flood": {
        "disaster_type": "Flood",
        "description": "Flash flooding overflowing riverbanks, submerging arterial bridges and cutting off ground transport.",
        "default_failures": [
            {"node_id": "bridge_north", "failure_type": "blocked", "severity": 1.0, "reason": "Water levels exceeding safety threshold by 2.4 meters"},
            {"node_id": "hosp_central", "failure_type": "unavailable", "severity": 1.0, "reason": "Basement generator and MRI facility submerged"},
            {"node_id": "comm_tower_north", "failure_type": "disabled", "severity": 1.0, "reason": "Substation transmission line shorted by floodwaters"}
        ]
    },
    "Earthquake": {
        "disaster_type": "Earthquake",
        "description": "Magnitude 6.8 seismic tremor collapsing transit overpasses, rupturing power lines, and creating structural fractures.",
        "default_failures": [
            {"node_id": "bridge_north", "failure_type": "blocked", "severity": 1.0, "reason": "Structural shear fracture detected across central span"},
            {"node_id": "road_arterial_north", "failure_type": "blocked", "severity": 0.8, "reason": "Debris blockage and surface fissures"},
            {"node_id": "power_substation_main", "failure_type": "disabled", "severity": 1.0, "reason": "High-voltage transformer collapse"}
        ]
    },
    "Cyclone": {
        "disaster_type": "Cyclone",
        "description": "Category 4 tropical cyclone with 160 km/h wind gusts downing power lines and communication masts.",
        "default_failures": [
            {"node_id": "comm_tower_north", "failure_type": "disabled", "severity": 1.0, "reason": "Transmission dish alignment lost and antenna mast collapsed"},
            {"node_id": "bridge_north", "failure_type": "blocked", "severity": 0.9, "reason": "Extreme crosswinds halting civilian vehicular movement"},
            {"node_id": "shelter_east", "failure_type": "overloaded", "severity": 0.5, "reason": "Roof flashing tear reducing dry intake capacity"}
        ]
    },
    "Urban Fire": {
        "disaster_type": "Urban Fire",
        "description": "Rapid multi-structure conflagration spreading across North Commercial and Residential boundary.",
        "default_failures": [
            {"node_id": "road_arterial_north", "failure_type": "blocked", "severity": 1.0, "reason": "Thick toxic smoke plume and intense radiant heat"},
            {"node_id": "power_substation_main", "failure_type": "disabled", "severity": 0.9, "reason": "Emergency automated grid shutdown to prevent explosions"}
        ]
    },
    "Power Grid Failure": {
        "disaster_type": "Power Grid Failure",
        "description": "Cascading regional blackout disabling traffic signals, cellular masts, and municipal water pumps.",
        "default_failures": [
            {"node_id": "power_substation_main", "failure_type": "disabled", "severity": 1.0, "reason": "Cascading transmission line trip"},
            {"node_id": "comm_tower_north", "failure_type": "disabled", "severity": 1.0, "reason": "Backup batteries exhausted after 30 minutes"}
        ]
    },
    "Communication Network Failure": {
        "disaster_type": "Communication Network Failure",
        "description": "Cellular core fiber severance resulting in 0% SMS, mobile data, and civilian alert delivery.",
        "default_failures": [
            {"node_id": "comm_tower_north", "failure_type": "disabled", "severity": 1.0, "reason": "Core optical fiber backhaul trunk severed"}
        ]
    },
    "Custom": {
        "disaster_type": "Custom",
        "description": "User-defined multi-hazard scenario with arbitrary failure injections.",
        "default_failures": []
    }
}
