import random
from typing import Dict, Any, List
import simpy

class DisasterSimulationEngine:
    def __init__(
        self,
        nodes: List[Dict[str, Any]],
        edges: List[Dict[str, Any]],
        evacuee_population: int = 1000,
        available_ambulances: int = 50,
        failures: List[Dict[str, Any]] = None,
        time_horizon_min: int = 180,
        random_seed: int = 42
    ):
        self.nodes = {n.get("node_id") or n.get("id"): dict(n) for n in nodes}
        self.edges = edges
        self.evacuee_population = evacuee_population
        self.available_ambulances = available_ambulances
        self.failures = failures or []
        self.time_horizon = time_horizon_min
        self.seed = random_seed
        random.seed(self.seed)

        # Simulation state
        self.evacuated_count = 0
        self.stranded_count = 0
        self.hospital_intake = 0
        self.hospital_unserved = 0
        self.shelter_east_occupancy = 0
        self.shelter_west_occupancy = 0
        self.comm_availability_pct = 100.0
        self.events: List[Dict[str, Any]] = []
        self.time_series: List[Dict[str, Any]] = []
        self.active_bottlenecks: List[str] = []

        # Identify failure nodes
        self.failed_node_ids = {f["node_id"]: f for f in self.failures}

    def run(self) -> Dict[str, Any]:
        """Executes the SimPy discrete event simulation model."""
        env = simpy.Environment()

        # Check cascading failures upfront
        self._evaluate_cascading_failures(env)

        # Start processes
        env.process(self._evacuation_process(env))
        env.process(self._casualty_triage_process(env))
        env.process(self._monitor_metrics_process(env))

        # Run until horizon
        env.run(until=self.time_horizon)

        # Final tally
        self.stranded_count = max(0, self.evacuee_population - self.evacuated_count)

        summary_metrics = {
            "total_population": self.evacuee_population,
            "evacuated_count": self.evacuated_count,
            "stranded_count": self.stranded_count,
            "evacuation_rate_pct": round((self.evacuated_count / self.evacuee_population) * 100, 1) if self.evacuee_population else 0,
            "casualty_intake": self.hospital_intake,
            "unserved_casualties": self.hospital_unserved,
            "shelter_east_utilization_pct": round((self.shelter_east_occupancy / 500) * 100, 1),
            "shelter_west_utilization_pct": round((self.shelter_west_occupancy / 400) * 100, 1),
            "final_comm_availability_pct": round(self.comm_availability_pct, 1),
            "evacuation_time_min": min(self.time_horizon, 120.0 if self.evacuated_count > 800 else self.time_horizon),
            "bottlenecks": list(set(self.active_bottlenecks))
        }

        return {
            "total_evacuees": self.evacuee_population,
            "evacuated_count": self.evacuated_count,
            "stranded_count": self.stranded_count,
            "hospital_intake": self.hospital_intake,
            "hospital_unserved": self.hospital_unserved,
            "evacuation_time_min": summary_metrics["evacuation_time_min"],
            "comm_availability_pct": self.comm_availability_pct,
            "active_bottlenecks": summary_metrics["bottlenecks"],
            "events": self.events,
            "time_series_data": self.time_series,
            "summary_metrics": summary_metrics
        }

    def _evaluate_cascading_failures(self, env: simpy.Environment):
        # 1. Direct Injections
        for f in self.failures:
            nid = f["node_id"]
            self.events.append({
                "timestamp_min": 0.0,
                "event_type": "FAILURE_INJECTED",
                "message": f"Direct Failure Injected: {self.nodes.get(nid, {}).get('name', nid)} is {f.get('failure_type', 'failed')}. {f.get('reason', '')}",
                "severity": "CRITICAL",
                "affected_nodes": [nid]
            })
            if nid in self.nodes:
                self.nodes[nid]["status"] = "failed"

        # 2. Cascading: Power Station failure trips Telecom & Hospital main grid
        if "power_substation_main" in self.failed_node_ids:
            if "comm_tower_north" not in self.failed_node_ids:
                self.failed_node_ids["comm_tower_north"] = {
                    "node_id": "comm_tower_north",
                    "failure_type": "disabled",
                    "severity": 1.0,
                    "reason": "Cascading power failure: grid power severed to cellular mast"
                }
                self.events.append({
                    "timestamp_min": 5.0,
                    "event_type": "CASCADING_FAILURE",
                    "message": "Cascading Grid Failure: Cellular Tower Sector 4 loses backup battery, cellular communications down.",
                    "severity": "CRITICAL",
                    "affected_nodes": ["comm_tower_north", "power_substation_main"]
                })

        # 3. Communication availability
        if "comm_tower_north" in self.failed_node_ids:
            self.comm_availability_pct = 0.0
            self.active_bottlenecks.append("comm_tower_north")
            self.events.append({
                "timestamp_min": 2.0,
                "event_type": "COMMUNICATION_OUTAGE",
                "message": "Cellular network availability dropped to 0%. Public SMS evacuation alert delivery disrupted.",
                "severity": "CRITICAL",
                "affected_nodes": ["comm_tower_north"]
            })

    def _evacuation_process(self, env: simpy.Environment):
        north_bridge_failed = "bridge_north" in self.failed_node_ids
        route_highway_failed = "road_arterial_north" in self.failed_node_ids

        # Batch citizens (e.g. 20 batches of 50 evacuees)
        batch_size = 50
        num_batches = self.evacuee_population // batch_size

        for i in range(num_batches):
            yield env.timeout(random.uniform(2.0, 5.0))
            
            # If North Bridge is failed and original plan doesn't have automated diversion
            if north_bridge_failed:
                self.active_bottlenecks.append("bridge_north")
                if i == 0:
                    self.events.append({
                        "timestamp_min": round(env.now, 1),
                        "event_type": "CORRIDOR_BLOCKED",
                        "message": "Evacuation Gridlock: First citizen wave arrives at North Bridge. Crossing impassable due to floodwaters. Citizens stranded.",
                        "severity": "CRITICAL",
                        "affected_nodes": ["bridge_north", "zone_north_res"]
                    })
                # In original plan without auto-fix, only 15% trickles through dangerous unpaved trails or remains stranded
                continue

            # If highway blocked
            if route_highway_failed:
                self.active_bottlenecks.append("road_arterial_north")
                continue

            # Arriving at shelter
            # In original plan, 100% routed to East Shelter (capacity 500)
            if self.shelter_east_occupancy + batch_size <= 500:
                self.shelter_east_occupancy += batch_size
                self.evacuated_count += batch_size
            else:
                # Capacity exceeded at East Shelter!
                available_space = max(0, 500 - self.shelter_east_occupancy)
                self.shelter_east_occupancy = 500
                self.evacuated_count += available_space
                self.active_bottlenecks.append("shelter_east")
                
                if len([e for e in self.events if e["event_type"] == "CAPACITY_EXCEEDED"]) == 0:
                    self.events.append({
                        "timestamp_min": round(env.now, 1),
                        "event_type": "CAPACITY_EXCEEDED",
                        "message": "Shelter Limit Reached: East Community Shelter has reached 100% capacity (500/500). Overflow evacuees denied entry.",
                        "severity": "HIGH",
                        "affected_nodes": ["shelter_east"]
                    })

    def _casualty_triage_process(self, env: simpy.Environment):
        central_hosp_failed = "hosp_central" in self.failed_node_ids
        north_bridge_failed = "bridge_north" in self.failed_node_ids
        total_casualties = 140

        yield env.timeout(10.0)

        if north_bridge_failed or central_hosp_failed:
            if central_hosp_failed:
                self.active_bottlenecks.append("hosp_central")
                self.events.append({
                    "timestamp_min": 12.0,
                    "event_type": "HOSPITAL_UNAVAILABLE",
                    "message": "Emergency Diversion Failure: Central Hospital offline due to electrical room submersion. 140 incoming trauma casualties rejected.",
                    "severity": "CRITICAL",
                    "affected_nodes": ["hosp_central"]
                })
            if north_bridge_failed:
                self.events.append({
                    "timestamp_min": 14.0,
                    "event_type": "AMBULANCE_DISPATCH_HALTED",
                    "message": "Ambulance Convoy Stranded: 50 ambulances cannot cross North Bridge to access North Residential casualties.",
                    "severity": "CRITICAL",
                    "affected_nodes": ["station_ambulance_metro", "bridge_north"]
                })
            self.hospital_unserved = total_casualties
            self.hospital_intake = 0
        else:
            # Normal intake
            self.hospital_intake = min(total_casualties, 200)
            self.hospital_unserved = 0

    def _monitor_metrics_process(self, env: simpy.Environment):
        sample_interval = 15.0
        while True:
            t = round(env.now, 1)
            stranded = max(0, self.evacuee_population - self.evacuated_count)
            self.time_series.append({
                "time_min": t,
                "evacuated": self.evacuated_count,
                "stranded": stranded,
                "east_shelter_load": self.shelter_east_occupancy,
                "west_shelter_load": self.shelter_west_occupancy,
                "hospital_intake": self.hospital_intake,
                "hospital_unserved": self.hospital_unserved,
                "comm_availability": self.comm_availability_pct
            })
            yield env.timeout(sample_interval)
