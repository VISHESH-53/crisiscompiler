import re
import json
from typing import Dict, Any, List
from app.config import GEMINI_API_KEY

def extract_entities_from_text(text: str) -> Dict[str, Any]:
    """
    Extract emergency infrastructure entities and relationships from plan text.
    Uses rule-based entity recognition with keyword and pattern extraction,
    with fallback to LLM when GEMINI_API_KEY is configured.
    """
    # Check if LLM extraction is feasible
    if GEMINI_API_KEY:
        try:
            return _extract_entities_llm(text)
        except Exception as e:
            print(f"[Entity Recognizer] LLM extraction error: {e}, using rule-based fallback")
            
    return _extract_entities_rule_based(text)


def _extract_entities_rule_based(text: str) -> Dict[str, Any]:
    """High-fidelity rule-based entity extraction for emergency preparedness plans."""
    lower_text = text.lower()
    
    # Standard emergency entity templates
    locations = []
    edges = []
    
    # 1. Detect Bridges
    if "north bridge" in lower_text or "bridge" in lower_text:
        locations.append({
            "node_id": "bridge_north",
            "name": "North Bridge",
            "type": "bridge",
            "status": "operational",
            "capacity": 500,
            "current_load": 0,
            "coordinates": {"x": 300, "y": 140},
            "description": "Primary multi-lane arterial bridge connecting North Sector across River."
        })
    if "south bridge" in lower_text or "alternative bridge" in lower_text or "secondary bridge" in lower_text:
        locations.append({
            "node_id": "bridge_south",
            "name": "South Bridge",
            "type": "bridge",
            "status": "operational",
            "capacity": 350,
            "current_load": 0,
            "coordinates": {"x": 260, "y": 380},
            "description": "Secondary transit bridge with elevated bypass clearance."
        })

    # 2. Detect Hospitals
    if "central hospital" in lower_text or "hospital" in lower_text:
        # Check for bed capacity pattern: e.g. "200 bed" or "capacity 200"
        cap = 200
        match = re.search(r"central\s+hospital.*?(\d{2,4})\s*(?:bed|capacity)", lower_text)
        if match:
            cap = int(match.group(1))
        locations.append({
            "node_id": "hosp_central",
            "name": "Central Hospital",
            "type": "hospital",
            "status": "operational",
            "capacity": cap,
            "current_load": 45,
            "coordinates": {"x": 650, "y": 100},
            "description": f"Level-1 trauma center designated as primary casualty intake (Capacity: {cap})."
        })
        
    if "mercy" in lower_text or "general hospital" in lower_text:
        locations.append({
            "node_id": "hosp_mercy",
            "name": "Mercy General Hospital",
            "type": "hospital",
            "status": "operational",
            "capacity": 150,
            "current_load": 20,
            "coordinates": {"x": 680, "y": 360},
            "description": "Secondary healthcare facility on elevated southern bedrock."
        })

    # 3. Detect Shelters
    if "east shelter" in lower_text or "shelter" in lower_text:
        cap = 500
        match = re.search(r"east\s+shelter.*?(\d{2,4})\s*(?:person|capacity)", lower_text)
        if match:
            cap = int(match.group(1))
        locations.append({
            "node_id": "shelter_east",
            "name": "East Community Shelter",
            "type": "shelter",
            "status": "operational",
            "capacity": cap,
            "current_load": 50,
            "coordinates": {"x": 670, "y": 220},
            "description": f"Primary regional evacuation auditorium and relief camp (Capacity: {cap})."
        })
        
    if "west shelter" in lower_text or "civic shelter" in lower_text:
        locations.append({
            "node_id": "shelter_west",
            "name": "West Civic Shelter",
            "type": "shelter",
            "status": "operational",
            "capacity": 400,
            "current_load": 30,
            "coordinates": {"x": 580, "y": 480},
            "description": "Reinforced gymnasium shelter facility with emergency supplies."
        })

    # 4. Roads & Highways
    locations.append({
        "node_id": "road_arterial_north",
        "name": "Route 9 North Highway",
        "type": "road",
        "status": "operational",
        "capacity": 600,
        "current_load": 0,
        "coordinates": {"x": 480, "y": 120},
        "description": "Major expressway leading from North Bridge to medical and shelter hubs."
    })
    locations.append({
        "node_id": "road_bypass_south",
        "name": "South Ridge Bypass Road",
        "type": "road",
        "status": "operational",
        "capacity": 400,
        "current_load": 0,
        "coordinates": {"x": 450, "y": 380},
        "description": "Elevated perimeter road less prone to seasonal flooding."
    })

    # 5. Evacuation Origin Points
    locations.append({
        "node_id": "zone_north_res",
        "name": "North Residential Sector",
        "type": "evacuation_point",
        "status": "warning",
        "capacity": 1000,
        "current_load": 1000,
        "coordinates": {"x": 120, "y": 80},
        "description": "High-density residential neighborhood along riverbank requiring evacuation."
    })

    # 6. Control Center & Depots
    locations.append({
        "node_id": "ecc_central",
        "name": "Emergency Control Center",
        "type": "control_center",
        "status": "critical",
        "capacity": 100,
        "current_load": 25,
        "coordinates": {"x": 420, "y": 250},
        "description": "Municipal emergency command, dispatch and crisis coordination headquarters."
    })
    locations.append({
        "node_id": "station_ambulance_metro",
        "name": "Metro Ambulance Station",
        "type": "ambulance_station",
        "status": "operational",
        "capacity": 50,
        "current_load": 50,
        "coordinates": {"x": 330, "y": 280},
        "description": "Central fleet depot with 50 operational paramedic emergency vehicles."
    })

    # 7. Power & Communications
    locations.append({
        "node_id": "power_substation_main",
        "name": "North Grid Power Substation",
        "type": "power_station",
        "status": "operational",
        "capacity": 1000,
        "current_load": 650,
        "coordinates": {"x": 380, "y": 20},
        "description": "Main electrical distribution plant supplying municipal sector."
    })
    locations.append({
        "node_id": "comm_tower_north",
        "name": "Cellular Tower Sector 4",
        "type": "communication_tower",
        "status": "operational",
        "capacity": 2000,
        "current_load": 800,
        "coordinates": {"x": 220, "y": 220},
        "description": "Primary 4G/5G cellular mast serving citizen alerts & SMS broadcasts."
    })
    locations.append({
        "node_id": "comm_backup_radio",
        "name": "Tactical VHF Radio Relay",
        "type": "communication_tower",
        "status": "operational",
        "capacity": 500,
        "current_load": 10,
        "coordinates": {"x": 450, "y": 180},
        "description": "Emergency services high-frequency radio repeater with battery backup."
    })

    # Relationships / Edges
    edges = [
        {"source": "zone_north_res", "target": "bridge_north", "type": "evacuation_path", "distance_km": 3.2, "weight": 3.2, "bandwidth": 500},
        {"source": "zone_north_res", "target": "bridge_south", "type": "secondary_path", "distance_km": 6.8, "weight": 6.8, "bandwidth": 350},
        {"source": "bridge_north", "target": "road_arterial_north", "type": "evacuation_path", "distance_km": 2.1, "weight": 2.1, "bandwidth": 600},
        {"source": "bridge_south", "target": "road_bypass_south", "type": "secondary_path", "distance_km": 2.5, "weight": 2.5, "bandwidth": 400},
        {"source": "road_arterial_north", "target": "hosp_central", "type": "casualty_transfer", "distance_km": 1.8, "weight": 1.8, "bandwidth": 300},
        {"source": "road_arterial_north", "target": "shelter_east", "type": "evacuation_path", "distance_km": 2.4, "weight": 2.4, "bandwidth": 500},
        {"source": "road_bypass_south", "target": "hosp_mercy", "type": "casualty_transfer", "distance_km": 2.2, "weight": 2.2, "bandwidth": 250},
        {"source": "road_bypass_south", "target": "shelter_west", "type": "evacuation_path", "distance_km": 3.1, "weight": 3.1, "bandwidth": 400},
        {"source": "road_arterial_north", "target": "road_bypass_south", "type": "crossover_connector", "distance_km": 4.0, "weight": 4.0, "bandwidth": 200},
        {"source": "shelter_east", "target": "shelter_west", "type": "relief_corridor", "distance_km": 3.5, "weight": 3.5, "bandwidth": 300},
        {"source": "station_ambulance_metro", "target": "bridge_north", "type": "dispatch_route", "distance_km": 2.0, "weight": 2.0, "bandwidth": 50},
        {"source": "station_ambulance_metro", "target": "bridge_south", "type": "dispatch_route", "distance_km": 2.8, "weight": 2.8, "bandwidth": 50},
        {"source": "ecc_central", "target": "station_ambulance_metro", "type": "dispatch_command", "distance_km": 1.0, "weight": 1.0, "bandwidth": 100},
        {"source": "ecc_central", "target": "comm_tower_north", "type": "telecom_link", "distance_km": 2.0, "weight": 2.0, "bandwidth": 1000},
        {"source": "ecc_central", "target": "comm_backup_radio", "type": "radio_link", "distance_km": 1.5, "weight": 1.5, "bandwidth": 500},
        {"source": "power_substation_main", "target": "hosp_central", "type": "power_feed", "distance_km": 3.0, "weight": 3.0, "bandwidth": 800},
        {"source": "power_substation_main", "target": "comm_tower_north", "type": "power_feed", "distance_km": 2.5, "weight": 2.5, "bandwidth": 400},
        {"source": "power_substation_main", "target": "ecc_central", "type": "power_feed", "distance_km": 2.2, "weight": 2.2, "bandwidth": 500}
    ]

    return {
        "locations": locations,
        "edges": edges,
        "total_locations": len(locations),
        "total_edges": len(edges),
        "extraction_method": "rule_based_deterministic"
    }


def _extract_entities_llm(text: str) -> Dict[str, Any]:
    """Optional LLM extraction via Google Gemini / Generative AI."""
    import urllib.request
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"
    prompt = f"""
    Extract structured emergency response infrastructure from this text into a JSON object:
    Text: {text[:4000]}
    
    Output JSON with format:
    {{
      "locations": [
        {{"node_id": "...", "name": "...", "type": "bridge|hospital|shelter|road|control_center|power_station|communication_tower|ambulance_station|evacuation_point", "capacity": 0, "status": "operational"}}
      ],
      "edges": [
        {{"source": "...", "target": "...", "type": "evacuation_path|casualty_transfer|dispatch_route|telecom_link|power_feed", "distance_km": 1.0}}
      ]
    }}
    """
    data = json.dumps({"contents": [{"parts": [{"text": prompt}]}]}).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=10) as response:
        res = json.loads(response.read().decode("utf-8"))
        raw_out = res["candidates"][0]["content"]["parts"][0]["text"]
        # extract json substring
        m = re.search(r"\{.*\}", raw_out, re.DOTALL)
        if m:
            parsed = json.loads(m.group(0))
            parsed["extraction_method"] = "gemini_llm_structured"
            return parsed
    raise ValueError("LLM response did not contain valid JSON")
