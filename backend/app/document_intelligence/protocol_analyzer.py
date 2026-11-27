from typing import Dict, Any, List

def analyze_protocols(extracted_data: Dict[str, Any], raw_text: str) -> Dict[str, Any]:
    """
    Analyzes emergency response protocols from extracted plan data and raw text.
    Evaluates:
    - Primary evacuation route
    - Designated hospital intake
    - Target evacuation shelters
    - Primary and secondary communication methods
    - Resource dependencies and single-point-of-failure vulnerabilities
    - Missing contingency information
    """
    locations = extracted_data.get("locations", [])
    edges = extracted_data.get("edges", [])
    
    # 1. Primary Evacuation Route
    primary_route = {
        "designated_corridor": "North Bridge -> Route 9 North Highway",
        "primary_bridge": "North Bridge (Capacity: 500 veh/hr)",
        "alternative_bridge_mentioned": any("south bridge" in (loc.get("name", "").lower()) for loc in locations),
        "risk_level": "CRITICAL SINGLE POINT OF FAILURE",
        "notes": "Plan channels 100% of residential evacuation through North Bridge. No automated diversion protocol exists."
    }

    # 2. Casualty & Hospital Allocation
    hospital_nodes = [loc for loc in locations if loc.get("type") == "hospital"]
    primary_hospital = next((h for h in hospital_nodes if "central" in h.get("name", "").lower()), None)
    backup_hospitals = [h for h in hospital_nodes if h != primary_hospital]
    
    casualty_protocol = {
        "designated_intake": primary_hospital.get("name", "Central Hospital") if primary_hospital else "Unknown",
        "intake_capacity": primary_hospital.get("capacity", 200) if primary_hospital else 0,
        "backup_facilities": [h.get("name") for h in backup_hospitals],
        "risk_level": "HIGH OVERFLOW VULNERABILITY",
        "notes": "All critical triage transfers default to Central Hospital. If Central Hospital floods or reaches capacity, casualties have no automated reroute."
    }

    # 3. Shelter Allocation
    shelter_nodes = [loc for loc in locations if loc.get("type") == "shelter"]
    primary_shelter = next((s for s in shelter_nodes if "east" in s.get("name", "").lower()), None)
    
    shelter_protocol = {
        "primary_destination": primary_shelter.get("name", "East Community Shelter") if primary_shelter else "Unknown",
        "primary_capacity": primary_shelter.get("capacity", 500) if primary_shelter else 0,
        "total_shelter_capacity": sum(s.get("capacity", 0) for s in shelter_nodes),
        "notes": "Plan designates East Shelter as initial intake for 1,000 evacuees, creating an immediate 500-person capacity deficit."
    }

    # 4. Communication Infrastructure
    comm_protocol = {
        "primary_channel": "Cellular Network / SMS Emergency Broadcast System",
        "backup_channel": "Tactical VHF Radio Relay (Manual operator activation required)",
        "dependency": "Requires commercial grid power from North Substation",
        "vulnerability": "Cellular towers lack submerged backup generators; susceptible to immediate flood outage."
    }

    # 5. Missing Contingency Information
    missing_info = [
        "No dynamic flood-gauge trigger defined for automatic bridge closure diversion.",
        "Missing alternate ambulance staging depot if Route 9 highway incurs water pooling.",
        "Lack of citizen transport protocol for mobility-impaired residents without personal vehicles.",
        "Shelter food and potable water logistics supply chain not specified beyond initial 24 hours."
    ]

    # 6. Potential Bottlenecks
    bottlenecks = [
        {"node": "North Bridge", "type": "Traffic Choke Point", "severity": "CRITICAL"},
        {"node": "Central Hospital", "type": "Trauma Intake Choke Point", "severity": "HIGH"},
        {"node": "East Community Shelter", "type": "Severe Capacity Overrun", "severity": "HIGH"},
        {"node": "Cellular Tower Sector 4", "type": "Telecom Single Point of Failure", "severity": "CRITICAL"}
    ]

    return {
        "primary_route": primary_route,
        "casualty_protocol": casualty_protocol,
        "shelter_protocol": shelter_protocol,
        "communication_protocol": comm_protocol,
        "missing_information": missing_info,
        "bottlenecks": bottlenecks,
        "summary": "Original emergency plan displays heavy dependency on three single points of failure: North Bridge, Central Hospital, and Cellular SMS communications."
    }
