"""pywebpush wrapper for dashboard notifications."""

from __future__ import annotations

import json
import logging
from typing import Any

from config import (
    SUBSCRIPTIONS_PATH,
    VAPID_CLAIMS_EMAIL,
    VAPID_PRIVATE_KEY,
    VAPID_PUBLIC_KEY,
)
from routes.notifications import append_notification

LOGGER = logging.getLogger("push_sender")


def _load_subscriptions() -> list[dict[str, Any]]:
    if not SUBSCRIPTIONS_PATH.exists():
        return []
    return json.loads(SUBSCRIPTIONS_PATH.read_text(encoding="utf-8"))


def _save_subscriptions(subscriptions: list[dict[str, Any]]) -> None:
    SUBSCRIPTIONS_PATH.parent.mkdir(parents=True, exist_ok=True)
    SUBSCRIPTIONS_PATH.write_text(json.dumps(subscriptions, indent=2), encoding="utf-8")


def send_push(
    *,
    title: str,
    body: str,
    notification_type: str,
    url: str = "/",
    actions: list[dict[str, str]] | None = None,
) -> int:
    """Send a Web Push payload to all registered endpoints."""

    append_notification(
        title=title,
        body=body,
        notification_type=notification_type,
        url=url,
    )
    if not VAPID_PUBLIC_KEY or not VAPID_PRIVATE_KEY:
        LOGGER.warning("VAPID keys not configured; push delivery skipped.")
        return 0

    try:
        from pywebpush import WebPushException, webpush
    except ImportError:
        LOGGER.error("pywebpush is not installed.")
        return 0

    payload = json.dumps(
        {
            "title": title,
            "body": body,
            "type": notification_type,
            "url": url,
            "actions": actions or [],
        }
    )
    subscriptions = _load_subscriptions()
    sent = 0
    stale: list[str] = []
    for sub in subscriptions:
        try:
            webpush(
                subscription_info=sub,
                data=payload,
                vapid_private_key=VAPID_PRIVATE_KEY,
                vapid_claims={"sub": VAPID_CLAIMS_EMAIL},
            )
            sent += 1
        except WebPushException as exc:
            status = getattr(getattr(exc, "response", None), "status_code", None)
            if status in {404, 410}:
                stale.append(sub.get("endpoint", ""))
            LOGGER.warning("Push failed for %s: %s", sub.get("endpoint"), exc)
        except Exception as exc:  # noqa: BLE001
            LOGGER.warning("Push error: %s", exc)
    if stale:
        kept = [s for s in subscriptions if s.get("endpoint") not in stale]
        _save_subscriptions(kept)
    return sent
