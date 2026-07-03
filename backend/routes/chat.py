"""Ollama chat proxy with streaming."""

from __future__ import annotations

import json

import httpx
from fastapi import APIRouter, Depends, Request
from fastapi.responses import StreamingResponse

from auth import require_auth
from config import OLLAMA_HOST

router = APIRouter(prefix="/api", tags=["chat"])


@router.post("/chat")
async def proxy_chat(
    request: Request,
    _: None = Depends(require_auth),
) -> StreamingResponse:
    body = await request.body()
    headers = {"Content-Type": "application/json"}

    async def stream() -> bytes:
        async with httpx.AsyncClient(timeout=None) as client:
            async with client.stream(
                "POST",
                f"{OLLAMA_HOST.rstrip('/')}/api/chat",
                content=body,
                headers=headers,
            ) as response:
                response.raise_for_status()
                async for chunk in response.aiter_bytes():
                    yield chunk

    return StreamingResponse(stream(), media_type="application/x-ndjson")
