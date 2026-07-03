"""Data source registry routes."""

from __future__ import annotations

import json
from pathlib import Path

from fastapi import APIRouter, Depends

from auth import require_auth
from config import SOURCE_CONFIG_PATH, SOURCE_REGISTRY_PATH

router = APIRouter(prefix="/api", tags=["sources"])


def _read_json(path: Path, default: object) -> object:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


@router.get("/sources")
def list_sources(_: None = Depends(require_auth)) -> list[dict]:
    config = _read_json(SOURCE_CONFIG_PATH, [])
    registry = _read_json(SOURCE_REGISTRY_PATH, {})
    registry_by_id = registry if isinstance(registry, dict) else {}

    if isinstance(config, list):
        sources = config
    else:
        sources = list(config.values()) if isinstance(config, dict) else []

    rows: list[dict] = []
    for source in sources:
        source_id = source.get("id", "")
        vetted = registry_by_id.get(source_id, {})
        rows.append(
            {
                "id": source_id,
                "county": source.get("county") or vetted.get("county", ""),
                "state": source.get("state") or vetted.get("state", ""),
                "status": vetted.get("status", "NEEDS_MANUAL_REVIEW"),
                "last_vetted": vetted.get("vetted_at"),
                "reason": vetted.get("reason", ""),
                "source_type": source.get("source_type") or vetted.get("source_type"),
            }
        )
    rows.sort(key=lambda row: (row["state"], row["county"]))
    return rows
