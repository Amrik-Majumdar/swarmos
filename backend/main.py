"""SwarmOS Dashboard FastAPI bridge."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import CORS_ORIGINS
from event_monitor import start_monitor
from routes import buyers, chat, health, logs, notifications, sources, status

logging.basicConfig(level=logging.INFO)
_monitor_stop = None


@asynccontextmanager
async def lifespan(_: FastAPI):
    global _monitor_stop
    _monitor_stop = start_monitor()
    yield
    if _monitor_stop is not None:
        _monitor_stop.set()


app = FastAPI(title="SwarmOS Dashboard API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(status.router)
app.include_router(buyers.router)
app.include_router(sources.router)
app.include_router(logs.router)
app.include_router(health.router)
app.include_router(chat.router)
app.include_router(notifications.router)


@app.get("/api/ping")
def ping() -> dict[str, str]:
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn

    from config import HOST, PORT

    uvicorn.run("main:app", host=HOST, port=PORT, reload=False)
