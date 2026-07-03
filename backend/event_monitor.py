"""Background monitor for dashboard Web Push triggers."""

from __future__ import annotations

import json
import logging
import sqlite3
import threading
import time
from datetime import datetime, timezone
from pathlib import Path

from config import (
    BUYERS_DB,
    CANDIDATES_PATH,
    FAILURE_CURATOR_STATE_PATH,
    FAILURE_CURATOR_STATUS_PATH,
    NOTIFICATION_PREFS_PATH,
    SUPERVISOR_HEARTBEAT_PATH,
    SWARMOS_ROOT,
    WORKFLOW_STATE_PATH,
)
from push_sender import send_push

LOGGER = logging.getLogger("event_monitor")

MONITOR_STATE_PATH = Path(__file__).resolve().parent / "data" / "monitor_state.json"
POLL_SECONDS = 60


def _read_json(path: Path, default: object) -> object:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def _write_json(path: Path, payload: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def _prefs() -> dict[str, bool]:
    return _read_json(
        NOTIFICATION_PREFS_PATH,
        {
            "buyer_approval": True,
            "lead_scored": True,
            "invoice_paid": True,
            "invoice_overdue": True,
            "failure_curator": True,
            "supervisor_silent": True,
        },
    )


def _maybe_send(notification_type: str, *, title: str, body: str, url: str = "/") -> None:
    if not _prefs().get(notification_type, True):
        return
    send_push(title=title, body=body, notification_type=notification_type, url=url)


def _check_buyer_approval(state: dict) -> None:
    candidates = _read_json(CANDIDATES_PATH, {})
    pending_ids = sorted(
        cid for cid, data in candidates.items() if data.get("status") == "PENDING_APPROVAL"
    )
    seen = set(state.get("pending_buyers", []))
    for candidate_id in pending_ids:
        if candidate_id in seen:
            continue
        data = candidates[candidate_id]
        _maybe_send(
            "buyer_approval",
            title="Buyer approval needed",
            body=f"{data.get('company_name', candidate_id)} is ready for review.",
            url="/buyers",
        )
    state["pending_buyers"] = pending_ids


def _check_leads_scored(state: dict) -> None:
    workflow = _read_json(WORKFLOW_STATE_PATH, {"leads": {}})
    scored_ids = sorted(
        lead_id
        for lead_id, lead in workflow.get("leads", {}).items()
        if lead.get("stage") == "SCORED"
    )
    seen = set(state.get("scored_leads", []))
    for lead_id in scored_ids:
        if lead_id in seen:
            continue
        lead = workflow["leads"][lead_id]
        _maybe_send(
            "lead_scored",
            title="Lead scored",
            body=f"{lead.get('address', lead_id)} scored {lead.get('distress_score', '?')}/10.",
            url="/",
        )
    state["scored_leads"] = scored_ids


def _check_invoices(state: dict) -> None:
    if not BUYERS_DB.exists():
        return
    paid_seen = set(state.get("paid_invoices", []))
    overdue_seen = set(state.get("overdue_invoices", []))
    with sqlite3.connect(BUYERS_DB) as db:
        db.row_factory = sqlite3.Row
        for row in db.execute(
            "SELECT i.id, i.status, i.amount, i.created_at, i.paid_at, b.business_name "
            "FROM invoices i JOIN buyers b ON b.id=i.buyer_id"
        ):
            invoice_id = str(row["id"])
            if row["status"] == "PAID" and invoice_id not in paid_seen:
                _maybe_send(
                    "invoice_paid",
                    title="Invoice paid",
                    body=f"{row['business_name']} paid ${row['amount']:.2f}.",
                    url="/buyers",
                )
                paid_seen.add(invoice_id)
            if row["status"] == "UNPAID":
                try:
                    created = datetime.fromisoformat(row["created_at"])
                    age = (datetime.now(timezone.utc) - created.replace(tzinfo=timezone.utc)).days
                except ValueError:
                    age = 0
                if age >= 7 and invoice_id not in overdue_seen:
                    _maybe_send(
                        "invoice_overdue",
                        title="Invoice overdue",
                        body=f"{row['business_name']} invoice #{row['id']} is {age} days overdue.",
                        url="/buyers",
                    )
                    overdue_seen.add(invoice_id)
    state["paid_invoices"] = sorted(paid_seen)
    state["overdue_invoices"] = sorted(overdue_seen)


def _check_failure_curator(state: dict) -> None:
    status = _read_json(FAILURE_CURATOR_STATUS_PATH, {})
    curator_state = _read_json(FAILURE_CURATOR_STATE_PATH, {})
    diagnosed = int(status.get("newly_diagnosed", 0))
    if diagnosed <= int(state.get("failure_diagnosed", 0)):
        return
    _maybe_send(
        "failure_curator",
        title="Failure curator update",
        body=f"New incident diagnosed ({diagnosed} total this cycle).",
        url="/alerts",
    )
    state["failure_diagnosed"] = diagnosed
    state["failure_seen"] = curator_state.get("seen", [])


def _check_supervisor(state: dict) -> None:
    heartbeat = _read_json(SUPERVISOR_HEARTBEAT_PATH, {})
    heartbeat_at = heartbeat.get("heartbeat_at")
    if not isinstance(heartbeat_at, (int, float)):
        return
    silent_minutes = (time.time() - heartbeat_at) / 60
    alerted = bool(state.get("supervisor_silent_alerted", False))
    if silent_minutes >= 30 and not alerted:
        _maybe_send(
            "supervisor_silent",
            title="Supervisor loop silent",
            body=f"No supervisor heartbeat for {silent_minutes:.0f} minutes.",
            url="/alerts",
        )
        state["supervisor_silent_alerted"] = True
    elif silent_minutes < 10:
        state["supervisor_silent_alerted"] = False


def _poll_once() -> None:
    state = _read_json(MONITOR_STATE_PATH, {})
    _check_buyer_approval(state)
    _check_leads_scored(state)
    _check_invoices(state)
    _check_failure_curator(state)
    _check_supervisor(state)
    state["last_poll"] = datetime.now(timezone.utc).isoformat()
    _write_json(MONITOR_STATE_PATH, state)


def _loop(stop: threading.Event) -> None:
    while not stop.is_set():
        try:
            _poll_once()
        except Exception as exc:  # noqa: BLE001
            LOGGER.warning("Monitor poll failed: %s", exc)
        stop.wait(POLL_SECONDS)


def start_monitor() -> threading.Event:
    stop = threading.Event()
    thread = threading.Thread(target=_loop, args=(stop,), name="dashboard-event-monitor", daemon=True)
    thread.start()
    LOGGER.info("Dashboard event monitor started (root=%s).", SWARMOS_ROOT)
    return stop
