"""Shared backend configuration."""

from __future__ import annotations

import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
DASHBOARD_DIR = BACKEND_DIR.parent
SWARMOS_ROOT = Path(
    os.environ.get("SWARMOS_ROOT", DASHBOARD_DIR.parent)
).resolve()

AUTH_TOKEN = os.environ.get("SWARMOS_DASHBOARD_TOKEN", "")
HOST = os.environ.get("SWARMOS_DASHBOARD_HOST", "0.0.0.0")
PORT = int(os.environ.get("SWARMOS_DASHBOARD_PORT", "8000"))
CORS_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "SWARMOS_CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]

OLLAMA_HOST = os.environ.get("OLLAMA_HOST", "http://127.0.0.1:11434")

VAPID_PUBLIC_KEY = os.environ.get("VAPID_PUBLIC_KEY", "")
VAPID_PRIVATE_KEY = os.environ.get("VAPID_PRIVATE_KEY", "")
VAPID_CLAIMS_EMAIL = os.environ.get("VAPID_CLAIMS_EMAIL", "mailto:admin@swarmos.local")

DATA_DIR = BACKEND_DIR / "data"
SUBSCRIPTIONS_PATH = DATA_DIR / "push_subscriptions.json"
NOTIFICATION_HISTORY_PATH = DATA_DIR / "notification_history.json"
NOTIFICATION_PREFS_PATH = DATA_DIR / "notification_prefs.json"

BUYERS_DB = SWARMOS_ROOT / "buyers.db"
CANDIDATES_PATH = SWARMOS_ROOT / "candidate_buyers.json"
WORKFLOW_STATE_PATH = SWARMOS_ROOT / "workflow_state.json"
SOURCE_CONFIG_PATH = SWARMOS_ROOT / "source_config.json"
SOURCE_REGISTRY_PATH = SWARMOS_ROOT / "source_registry.json"
AGENT_LOG_PATH = SWARMOS_ROOT / "agent_runtime.log"
FAILURE_CURATOR_STATUS_PATH = SWARMOS_ROOT / "failure_curator_status.json"
FAILURE_CURATOR_STATE_PATH = SWARMOS_ROOT / "failure_curator_state.json"
SUPERVISOR_HEARTBEAT_PATH = SWARMOS_ROOT / "supervisor_heartbeat.json"
