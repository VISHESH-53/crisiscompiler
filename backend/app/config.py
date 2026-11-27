import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
WORKSPACE_DIR = BASE_DIR.parent
SAMPLE_DATA_DIR = WORKSPACE_DIR / "sample_data"

# Detect Vercel serverless environment (where /var/task is read-only and only /tmp is writable)
IS_VERCEL = bool(os.getenv("VERCEL") or os.getenv("VERCEL_ENV"))

if IS_VERCEL:
    WRITABLE_DIR = Path("/tmp/crisiscompiler")
else:
    WRITABLE_DIR = WORKSPACE_DIR

GENERATED_REPORTS_DIR = WRITABLE_DIR / "generated_reports"
UPLOADS_DIR = WRITABLE_DIR / "uploads"

# Ensure writable runtime directories exist
WRITABLE_DIR.mkdir(parents=True, exist_ok=True)
GENERATED_REPORTS_DIR.mkdir(parents=True, exist_ok=True)
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
if not IS_VERCEL:
    SAMPLE_DATA_DIR.mkdir(parents=True, exist_ok=True)

# Normalize Postgres scheme for SQLAlchemy 2.0 when DATABASE_URL is provided
_raw_db_url = os.getenv("DATABASE_URL", "")
if _raw_db_url.startswith("postgres://"):
    _raw_db_url = _raw_db_url.replace("postgres://", "postgresql://", 1)

_default_sqlite_path = (WRITABLE_DIR / "crisiscompiler.db") if IS_VERCEL else (BASE_DIR / "crisiscompiler.db")
DATABASE_URL = _raw_db_url or f"sqlite:///{_default_sqlite_path}"

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
APP_ENV = os.getenv("APP_ENV", "production" if IS_VERCEL else "development")
