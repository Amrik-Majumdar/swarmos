"""Agent runtime log tail."""

from __future__ import annotations

from collections import deque

from fastapi import APIRouter, Depends

from auth import require_auth
from config import AGENT_LOG_PATH

router = APIRouter(prefix="/api", tags=["logs"])


@router.get("/logs")
def tail_logs(_: None = Depends(require_auth)) -> dict[str, list[str] | int]:
    if not AGENT_LOG_PATH.exists():
        return {"lines": [], "count": 0}
    with AGENT_LOG_PATH.open(encoding="utf-8", errors="replace") as handle:
        lines = deque(handle, maxlen=100)
    return {"lines": list(lines), "count": len(lines)}
