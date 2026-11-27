from typing import Dict, Any, List

def generate_compiler_diagnostics(
    graph_metrics: Dict[str, Any],
    sim_results: Dict[str, Any],
    nodes_dict: Dict[str, Any]
) -> List[Dict[str, Any]]:
    """
    Analyzes simulation outputs and graph topological bottlenecks to synthesize
    compiler-grade diagnostics and warnings.
    """
    diagnostics = []
    active_bottlenecks = sim_results.get("active_bottlenecks", [])
    stranded_count = sim_results.get("stranded_count", 0)
    unserved_casualties = sim_results.get("hospital_unserved", 0)
    comm_pct = sim_results.get("comm_availability_pct", 100.0)
    articulation_points = graph_metrics.get("articulation_points", [])

    # Check 1: Critical Route Disconnection / Bridge Failure
    if "bridge_north" in active_bottlenecks or stranded_count > 0:
        diagnostics.append({
            "error_code": "ERROR 001",
            "title": "CRITICAL INFRASTRUCTURE FAILURE: PRIMARY EVACUATION ROUTE DISCONNECTED",
            "severity": "CRITICAL",
            "affected_infrastructure": ["bridge_north", "zone_north_res", "road_arterial_north"],
            "root_cause": "North Bridge is configured as a single point of failure (articulation cut vertex) with zero automated detour failover logic.",
            "impact": f"100% of North Residential Sector ({stranded_count} citizens) are trapped on riverbank with rising floodwaters.",
            "suggested_correction": "Re-compile route graph to activate South Bridge bypass corridor and dispatch dynamic variable-message signs.",
            "auto_fix_available": True
        })

    # Check 2: Hospital Offline / Triage Bottleneck
    if "hosp_central" in active_bottlenecks or unserved_casualties > 0:
        diagnostics.append({
            "error_code": "ERROR 002",
            "title": "TRAUMA INTAKE COLLAPSE: CENTRAL HOSPITAL CAPACITY UNREACHABLE",
            "severity": "CRITICAL",
            "affected_infrastructure": ["hosp_central", "station_ambulance_metro", "hosp_mercy"],
            "root_cause": "Emergency plan funnels all triage transports to Central Hospital with no load balancing across secondary facilities.",
            "impact": f"{unserved_casualties} acute trauma casualties left unserved without verified hospital destination.",
            "suggested_correction": "Activate regional emergency medical redistribution algorithm; re-allocate 140 casualties to Mercy General Hospital.",
            "auto_fix_available": True
        })

    # Check 3: Cellular Communication Outage
    if comm_pct < 20.0 or "comm_tower_north" in active_bottlenecks:
        diagnostics.append({
            "error_code": "ERROR 003",
            "title": "TELECOMMUNICATION FAILURE: PRIMARY CITIZEN BROADCAST NETWORK DOWN",
            "severity": "CRITICAL",
            "affected_infrastructure": ["comm_tower_north", "ecc_central", "comm_backup_radio"],
            "root_cause": "Primary cellular tower lacks flood-proof autonomous power; cellular availability dropped to 0%.",
            "impact": "Evacuation instructions, reverse-911 alerts, and emergency SMS broadcasts fail to reach the population.",
            "suggested_correction": "Trigger immediate failover to municipal Tactical VHF Radio network and mobile loudspeaker patrol units.",
            "auto_fix_available": True
        })

    # Check 4: Shelter Capacity Overflow
    if "shelter_east" in active_bottlenecks or sim_results.get("summary_metrics", {}).get("shelter_east_utilization_pct", 0) >= 100:
        diagnostics.append({
            "error_code": "WARNING 004",
            "title": "SHELTER DEFICIT RISK: EAST COMMUNITY SHELTER CAPACITY EXCEEDED",
            "severity": "HIGH",
            "affected_infrastructure": ["shelter_east", "shelter_west"],
            "root_cause": "Plan concentrated 1,000 projected evacuees into East Shelter which only has a maximum rated capacity of 500 beds.",
            "impact": "Up to 500 evacuees face shelter denial, overcrowding hazards, and lack of sanitary relief facilities.",
            "suggested_correction": "Partition evacuation streams: split 500 evacuees to East Shelter and 400 evacuees to West Civic Shelter.",
            "auto_fix_available": True
        })

    # Check 5: Topological Articulation Warnings
    for art in articulation_points:
        if art not in ["bridge_north", "comm_tower_north", "hosp_central"] and art in nodes_dict:
            node_name = nodes_dict[art].get("name", art)
            diagnostics.append({
                "error_code": f"WARNING 00{len(diagnostics) + 1}",
                "title": f"TOPOLOGICAL VULNERABILITY: ARTICULATION NODE {node_name.upper()}",
                "severity": "MEDIUM",
                "affected_infrastructure": [art],
                "root_cause": f"{node_name} represents a single articulation vertex whose disruption severs network connectivity.",
                "impact": "High sensitivity to localized disruptions along adjoining transit edges.",
                "suggested_correction": f"Introduce redundant interconnecting corridors linking {node_name} to adjacent sectors.",
                "auto_fix_available": False
            })

    # Check 6: Power dependency warning
    if "power_substation_main" in active_bottlenecks:
        diagnostics.append({
            "error_code": f"WARNING 00{len(diagnostics) + 1}",
            "title": "POWER GRID DISRUPTION: AUXILIARY GENERATOR SWITCH FAILURE",
            "severity": "HIGH",
            "affected_infrastructure": ["power_substation_main"],
            "root_cause": "Electrical distribution substation offline without verified automated ATS transfer.",
            "impact": "Secondary communications and street lighting along bypass routes degraded.",
            "suggested_correction": "Deploy mobile diesel generator sets to Sector 4 and command outposts.",
            "auto_fix_available": True
        })

    return diagnostics
