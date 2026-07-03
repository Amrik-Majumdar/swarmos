"""Pipeline status and metrics."""

from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, Depends

from auth import require_auth
from config import (
    BUYERS_DB,
    CANDIDATES_PATH,
    SOURCE_REGISTRY_PATH,
    WORKFLOW_STATE_PATH,
)

router = APIRouter(prefix="/api", tags=["status"])


def _read_json(path: Path, default: object) -> object:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def _pipeline_metrics() -> dict[str, float | int]:
    registry = _read_json(SOURCE_REGISTRY_PATH, {})
    active_sources = sum(
        1
        for source in registry.values()
        if source.get("status") in {"OPEN_DATA_READY", "SCRAPE_VERIFIED"}
    )
    candidates = _read_json(CANDIDATES_PATH, {})
    pending = sum(
        1 for c in candidates.values() if c.get("status") == "PENDING_APPROVAL"
    )
    state = _read_json(WORKFLOW_STATE_PATH, {"leads": {}})
    leads_scored = sum(
        1 for lead in state.get("leads", {}).values() if lead.get("stage") == "SCORED"
    )
    approved_buyers = 0
    revenue = 0.0
    if BUYERS_DB.exists():
        with sqlite3.connect(BUYERS_DB) as db:
            approved_buyers = db.execute("SELECT COUNT(*) FROM buyers").fetchone()[0]
            row = db.execute(
                "SELECT COALESCE(SUM(amount), 0) FROM invoices WHERE status='PAID'"
            ).fetchone()
            revenue = float(row[0] if row else 0)
    return {
        "active_sources": active_sources,
        "source_count": len(registry) if isinstance(registry, dict) else 0,
        "candidate_count": len(candidates) if isinstance(candidates, dict) else 0,
        "pending_approval_count": pending,
        "approved_buyer_count": approved_buyers,
        "leads_scored": leads_scored,
        "revenue": round(revenue, 2),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/status")
def get_status(_: None = Depends(require_auth)) -> dict[str, float | int]:
    return _pipeline_metrics()
