"""Buyer candidate and approval routes."""

from __future__ import annotations

import json
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from auth import require_auth
from config import BUYERS_DB, CANDIDATES_PATH, SWARMOS_ROOT

if str(SWARMOS_ROOT) not in sys.path:
    sys.path.insert(0, str(SWARMOS_ROOT))

from buyer_approval import approve_candidate, reject_candidate  # noqa: E402

router = APIRouter(prefix="/api/buyers", tags=["buyers"])


class BuyerActionRequest(BaseModel):
    candidate_id: str = Field(min_length=1)


def _read_candidates() -> dict:
    if not CANDIDATES_PATH.exists():
        return {}
    return json.loads(CANDIDATES_PATH.read_text(encoding="utf-8"))


def _candidate_payload(candidate_id: str, data: dict) -> dict:
    return {
        "id": candidate_id,
        "company_name": data.get("company_name", ""),
        "fit_score": data.get("fit_score"),
        "counties": data.get("counties", []),
        "coverage_verified": data.get("coverage_verified", False),
        "public_email": data.get("public_email", ""),
        "public_phone": data.get("public_phone", ""),
        "status": data.get("status", ""),
        "proposed_fee": data.get("proposed_fee"),
        "fit_rationale": data.get("fit_rationale", []),
        "discovered_at": data.get("discovered_at"),
    }


@router.get("/candidates")
def list_candidates(_: None = Depends(require_auth)) -> list[dict]:
    candidates = _read_candidates()
    pending = [
        _candidate_payload(cid, data)
        for cid, data in candidates.items()
        if data.get("status") == "PENDING_APPROVAL"
    ]
    pending.sort(key=lambda item: item.get("fit_score") or 0, reverse=True)
    return pending


@router.get("/approved")
def list_approved(_: None = Depends(require_auth)) -> list[dict]:
    if not BUYERS_DB.exists():
        return []
    with sqlite3.connect(BUYERS_DB) as db:
        db.row_factory = sqlite3.Row
        buyers = db.execute(
            "SELECT id, business_name, delivery_email, geographies_json, per_lead_fee, "
            "delivery_paused, pause_reason FROM buyers ORDER BY id"
        ).fetchall()
        results: list[dict] = []
        for buyer in buyers:
            invoices = db.execute(
                "SELECT id, amount, status, created_at, paid_at FROM invoices "
                "WHERE buyer_id=? ORDER BY created_at DESC",
                (buyer["id"],),
            ).fetchall()
            invoice_rows = [dict(row) for row in invoices]
            unpaid = [row for row in invoice_rows if row["status"] == "UNPAID"]
            aging_days = None
            if unpaid:
                try:
                    created = datetime.fromisoformat(unpaid[0]["created_at"])
                    aging_days = (
                        datetime.now(timezone.utc) - created.replace(tzinfo=timezone.utc)
                    ).days
                except ValueError:
                    aging_days = None
            results.append(
                {
                    "id": buyer["id"],
                    "business_name": buyer["business_name"],
                    "delivery_email": buyer["delivery_email"],
                    "geographies": json.loads(buyer["geographies_json"]),
                    "per_lead_fee": buyer["per_lead_fee"],
                    "delivery_paused": bool(buyer["delivery_paused"]),
                    "pause_reason": buyer["pause_reason"],
                    "invoices": invoice_rows,
                    "invoice_status": "paid" if not unpaid else "unpaid",
                    "aging_days": aging_days,
                }
            )
        return results


@router.post("/approve")
def approve_buyer(
    body: BuyerActionRequest,
    _: None = Depends(require_auth),
) -> dict[str, str]:
    message = approve_candidate(body.candidate_id)
    if message.startswith("APPROVED"):
        return {"status": "ok", "message": message}
    raise HTTPException(status_code=400, detail=message)


@router.post("/reject")
def reject_buyer(
    body: BuyerActionRequest,
    _: None = Depends(require_auth),
) -> dict[str, str]:
    message = reject_candidate(body.candidate_id)
    if message.startswith("REJECTED"):
        return {"status": "ok", "message": message}
    raise HTTPException(status_code=400, detail=message)
