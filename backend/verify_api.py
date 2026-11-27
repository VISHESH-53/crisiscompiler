import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

# 1. Health check
res = client.get("/api/health")
print("Health:", res.status_code, res.json())
assert res.status_code == 200

# 2. Dashboard overview
res = client.get("/api/dashboard/overview")
print("Dashboard Overview:", res.status_code, res.json()["project_name"])
assert res.status_code == 200

# 3. Plans list
res = client.get("/api/plans")
print("Plans count:", len(res.json()))
assert res.status_code == 200
plan_id = res.json()[0]["id"]

# 4. Graph endpoint
res = client.get(f"/api/graph/{plan_id}")
print("Graph nodes:", len(res.json()["nodes"]), "edges:", len(res.json()["edges"]))
assert res.status_code == 200

# 5. Live Flood Demo
print("Running full Live Flood Demo...")
res = client.post("/api/demo/flood")
print("Demo Status:", res.status_code, res.json()["success"])
assert res.status_code == 200
run_id = res.json()["run_id"]
report_id = res.json()["report_id"]

# 6. Diagnostics
res = client.get(f"/api/diagnostics/{run_id}")
print("Diagnostics total errors:", res.json()["total_errors"])
assert res.status_code == 200

# 7. Optimization
res = client.post("/api/optimization/run", json={"run_id": run_id})
print("Optimization solver:", res.json()["solver_name"], "status:", res.json()["status"])
assert res.status_code == 200

# 8. Report download
res = client.get(f"/api/reports/{report_id}/download")
print("Report download status:", res.status_code, "length:", len(res.content))
assert res.status_code == 200

print("\n===============================")
print("ALL FASTAPI ENDPOINTS VERIFIED!")
print("===============================")
