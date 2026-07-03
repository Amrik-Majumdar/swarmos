"""Web Push subscription storage and history."""

from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from auth import require_auth
from config import (
    DATA_DIR,
    NOTIFICATION_HISTORY_PATH,
    NOTIFICATION_PREFS_PATH,
    SUBSCRIPTIONS_PATH,
    VAPID_PUBLIC_KEY,
)

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


class PushSubscriptionKeys(BaseModel):
    p256dh: str
    auth: str


class PushSubscriptionBody(BaseModel):
    endpoint: str
    keys: PushSubscriptionKeys
    contentEncoding: str | None = None


class NotificationPrefsBody(BaseModel):
    preferences: dict[str, bool]


def _ensure_data_dir() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)


def _read_json(path, default: Any) -> Any:
    _ensure_data_dir()
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def _write_json(path, payload: Any) -> None:
    _ensure_data_dir()
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


@router.get("/vapid-public-key")
def get_vapid_public_key(_: None = Depends(require_auth)) -> dict[str, str]:
    return {"publicKey": VAPID_PUBLIC_KEY}


@router.post("/subscribe")
def subscribe(
    body: PushSubscriptionBody,
    _: None = Depends(require_auth),
) -> dict[str, str]:
    subscriptions = _read_json(SUBSCRIPTIONS_PATH, [])
    entry = body.model_dump()
    entry["subscribed_at"] = datetime.now(timezone.utc).isoformat()
    if not any(item.get("endpoint") == body.endpoint for item in subscriptions):
        subscriptions.append(entry)
        _write_json(SUBSCRIPTIONS_PATH, subscriptions)
    return {"status": "ok"}


@router.get("/history")
def notification_history(_: None = Depends(require_auth)) -> list[dict]:
    return _read_json(NOTIFICATION_HISTORY_PATH, [])


@router.post("/history/{notification_id}/read")
def mark_read(
    notification_id: str,
    _: None = Depends(require_auth),
) -> dict[str, str]:
    history = _read_json(NOTIFICATION_HISTORY_PATH, [])
    for item in history:
        if item.get("id") == notification_id:
            item["read"] = True
    _write_json(NOTIFICATION_HISTORY_PATH, history)
    return {"status": "ok"}


@router.get("/preferences")
def get_preferences(_: None = Depends(require_auth)) -> dict[str, bool]:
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


@router.put("/preferences")
def update_preferences(
    body: NotificationPrefsBody,
    _: None = Depends(require_auth),
) -> dict[str, bool]:
    _write_json(NOTIFICATION_PREFS_PATH, body.preferences)
    return body.preferences


def append_notification(
    *,
    title: str,
    body: str,
    notification_type: str,
    url: str = "/",
) -> dict:
    history = _read_json(NOTIFICATION_HISTORY_PATH, [])
    entry = {
        "id": uuid.uuid4().hex[:12],
        "title": title,
        "body": body,
        "type": notification_type,
        "url": url,
        "read": False,
        "sent_at": datetime.now(timezone.utc).isoformat(),
    }
    history.insert(0, entry)
    _write_json(NOTIFICATION_HISTORY_PATH, history[:500])
    return entry
