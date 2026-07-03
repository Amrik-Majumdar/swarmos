"""System health and telemetry."""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path

from fastapi import APIRouter, Depends

from auth import require_auth
from config import (
    FAILURE_CURATOR_STATE_PATH,
    FAILURE_CURATOR_STATUS_PATH,
    SUPERVISOR_HEARTBEAT_PATH,
    SWARMOS_ROOT,
)

if str(SWARMOS_ROOT) not in sys.path:
    sys.path.insert(0, str(SWARMOS_ROOT))

from resource_telemetry import log_resource_snapshot  # noqa: E402

router = APIRouter(prefix="/api", tags=["health"])


def _read_json(path: Path, default: object) -> object:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


@router.get("/health")
def get_health(_: None = Depends(require_auth)) -> dict:
    failure_status = _read_json(FAILURE_CURATOR_STATUS_PATH, {})
    failure_state = _read_json(FAILURE_CURATOR_STATE_PATH, {})
    supervisor = _read_json(SUPERVISOR_HEARTBEAT_PATH, {})
    telemetry = log_resource_snapshot()
    heartbeat_at = supervisor.get("heartbeat_at")
    supervisor_silent_minutes = None
    if isinstance(heartbeat_at, (int, float)):
        supervisor_silent_minutes = round((time.time() - heartbeat_at) / 60, 1)
    return {
        "failure_curator_status": failure_status,
        "failure_curator_state": failure_state,
        "supervisor_heartbeat": supervisor,
        "supervisor_silent_minutes": supervisor_silent_minutes,
        "telemetry": telemetry,
    }
