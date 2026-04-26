"""
MSH Command Center ↔ MONI Bridge
=================================

WebSocket relay that connects MONI's multi-agent backend to the
MSH Command Center dashboard frontend.

Architecture:
    MONI agents (FALAH, AURIX, BAYAN, ...) 
         │ emit telemetry via Redis pub/sub OR HTTP webhook
         ▼
    This bridge (FastAPI)
         │ broadcasts via WebSocket
         ▼
    Dashboard frontend (browser)

Run:
    pip install fastapi uvicorn redis pydantic
    uvicorn moni_bridge:app --host 0.0.0.0 --port 8080 --reload

Connect dashboard:
    VITE_WS_URL=ws://your-vps:8080/agents npm run dev

Author: MS Hadianto
"""

import asyncio
import json
import logging
from contextlib import asynccontextmanager
from datetime import datetime
from typing import Set

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ---------- LOGGING ----------
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger("msh-bridge")


# ---------- MESSAGE SCHEMAS ----------
class AgentUpdate(BaseModel):
    """Sent when an agent's status/progress/task changes."""
    type: str = "agent_update"
    id: str            # e.g. "codex" — must match registry
    pct: float | None = None
    task: str | None = None
    detail: str | None = None


class LogEvent(BaseModel):
    """Sent when an agent produces a log line."""
    type: str = "log"
    agent: str
    message: str


class SpeakingState(BaseModel):
    """Sent when voice pipeline state changes."""
    type: str = "speaking_state"
    isSpeaking: bool


# ---------- AGENT MAPPING ----------
# Maps MONI's real agent names → dashboard slot IDs.
# Edit this to bind YOUR agents to dashboard cells.
MONI_AGENT_MAP = {
    # MONI agent name  →  Dashboard slot
    "FALAH":   "prism",    # Sharia wealth management → DATA slot
    "AURIX":   "aegis",    # Benford fraud detection → SECURITY slot
    "BAYAN":   "atlas",    # RAG research engine → RESEARCH slot
    # The rest stay generic and run on simulated telemetry
    # until you add more MONI agents.
}


def map_moni_to_slot(moni_name: str) -> str | None:
    """Translate MONI agent name to dashboard slot id."""
    return MONI_AGENT_MAP.get(moni_name.upper())


# ---------- CONNECTION MANAGER ----------
class ConnectionManager:
    """Tracks active WebSocket clients and broadcasts to all."""
    def __init__(self):
        self.active: Set[WebSocket] = set()

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active.add(ws)
        log.info(f"Client connected. Total: {len(self.active)}")

    def disconnect(self, ws: WebSocket):
        self.active.discard(ws)
        log.info(f"Client disconnected. Total: {len(self.active)}")

    async def broadcast(self, payload: dict):
        """Send to all clients; drop dead connections."""
        if not self.active:
            return
        msg = json.dumps(payload)
        dead = []
        for ws in self.active:
            try:
                await ws.send_text(msg)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)


manager = ConnectionManager()


# ---------- LIFESPAN ----------
@asynccontextmanager
async def lifespan(app: FastAPI):
    log.info("MSH Bridge starting...")
    # Optional: kick off Redis subscriber here for production
    # asyncio.create_task(redis_subscriber())
    yield
    log.info("MSH Bridge shutting down...")


# ---------- APP ----------
app = FastAPI(title="MSH Command Center Bridge", version="0.3.2", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- ENDPOINTS ----------

@app.get("/")
def root():
    return {
        "service": "msh-bridge",
        "version": "0.3.2",
        "clients": len(manager.active),
        "mapped_agents": list(MONI_AGENT_MAP.values()),
    }


@app.websocket("/agents")
async def agents_ws(ws: WebSocket):
    """Frontend connects here. Send heartbeat every 25s."""
    await manager.connect(ws)
    try:
        # Send initial hello
        await ws.send_json({
            "type": "log",
            "agent": "system",
            "message": f"connected to msh-bridge v0.3.2",
        })
        # Keep-alive loop
        while True:
            try:
                await asyncio.wait_for(ws.receive_text(), timeout=25)
            except asyncio.TimeoutError:
                await ws.send_json({"type": "ping"})
    except WebSocketDisconnect:
        manager.disconnect(ws)


@app.post("/emit/agent")
async def emit_agent(update: AgentUpdate):
    """
    MONI agents POST here when their state changes.
    
    Example from FALAH agent:
        POST /emit/agent
        { "id": "FALAH", "pct": 65, "task": "rebalancing portfolio", 
          "detail": "JII coverage 92%" }
    """
    # Translate MONI name → dashboard slot
    slot = map_moni_to_slot(update.id) or update.id.lower()
    payload = update.model_dump()
    payload["id"] = slot
    await manager.broadcast(payload)
    return {"ok": True, "broadcast_to": slot}


@app.post("/emit/log")
async def emit_log(event: LogEvent):
    """
    MONI agents POST log lines here.
    
    Example:
        POST /emit/log
        { "agent": "AURIX", "message": "fraud score 0.12 — clean" }
    """
    slot = map_moni_to_slot(event.agent) or event.agent.lower()
    payload = event.model_dump()
    payload["agent"] = slot
    await manager.broadcast(payload)
    return {"ok": True}


@app.post("/emit/speaking")
async def emit_speaking(state: SpeakingState):
    """Voice pipeline state change."""
    await manager.broadcast(state.model_dump())
    return {"ok": True}


# ---------- DEMO PRODUCER (remove in prod) ----------
@app.post("/demo/burst")
async def demo_burst():
    """Simulate a burst of agent activity for testing."""
    import random
    agents = list(MONI_AGENT_MAP.values()) + ["codex", "forge", "muse"]
    for _ in range(8):
        agent = random.choice(agents)
        await manager.broadcast({
            "type": "agent_update",
            "id": agent,
            "pct": random.randint(10, 100),
            "task": random.choice(["processing batch", "running query", "syncing state"]),
            "detail": f"step {random.randint(1, 50)}",
        })
        await asyncio.sleep(0.3)
    return {"ok": True, "events": 8}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8080)
