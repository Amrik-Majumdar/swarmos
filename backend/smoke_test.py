import sys
from pathlib import Path

backend_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(backend_dir))
import os

os.environ["SWARMOS_DASHBOARD_TOKEN"] = "test"
os.environ["SWARMOS_ROOT"] = str(backend_dir.parent.parent)

from main import app  # noqa: E402

print("OK", app.title)
