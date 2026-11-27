import io
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)
pdf_content = b"%PDF-1.4 \n1 0 obj\n<< /Title (Test Plan) >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF"
dummy_pdf = io.BytesIO(pdf_content)

res = client.post('/api/plans/upload', files={'file': ('custom_emergency_plan.pdf', dummy_pdf, 'application/pdf')})
print("Upload status:", res.status_code)
print("Upload response:", res.json())
assert res.status_code == 200
assert res.json()["status"] == "uploaded"
print("Upload verified 100% OK!")
