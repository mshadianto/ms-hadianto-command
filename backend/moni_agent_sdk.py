"""
MONI Agent SDK
==============

Drop-in client for MONI agents to report status/logs to the
MSH Command Center via the bridge.

Usage in your FALAH/AURIX/BAYAN agent code:

    from moni_agent_sdk import AgentReporter
    
    reporter = AgentReporter("FALAH", bridge_url="http://localhost:8080")
    
    # Update status as work progresses
    reporter.update(pct=20, task="rebalancing portfolio", detail="JII coverage 92%")
    reporter.log("fetched 47 sharia-compliant tickers")
    
    # ... do work ...
    
    reporter.update(pct=100, task="idle", detail="last run 12s ago")

Author: MS Hadianto
"""

import logging
import threading
from typing import Optional

import requests

log = logging.getLogger(__name__)


class AgentReporter:
    """Lightweight reporter — non-blocking, fails silently if bridge is down."""

    def __init__(self, agent_id: str, bridge_url: str = "http://localhost:8080", timeout: float = 1.0):
        self.agent_id = agent_id
        self.bridge_url = bridge_url.rstrip("/")
        self.timeout = timeout

    def _send_async(self, endpoint: str, payload: dict):
        """Fire-and-forget POST in background thread."""
        def _do():
            try:
                requests.post(
                    f"{self.bridge_url}{endpoint}",
                    json=payload,
                    timeout=self.timeout,
                )
            except Exception as e:
                log.debug(f"[{self.agent_id}] bridge unreachable: {e}")
        threading.Thread(target=_do, daemon=True).start()

    def update(
        self,
        pct: Optional[float] = None,
        task: Optional[str] = None,
        detail: Optional[str] = None,
    ):
        """Update agent status. Any field can be None — only set fields update."""
        payload = {"id": self.agent_id}
        if pct is not None:
            payload["pct"] = pct
        if task is not None:
            payload["task"] = task
        if detail is not None:
            payload["detail"] = detail
        self._send_async("/emit/agent", payload)

    def log(self, message: str):
        """Send a log line to the dashboard."""
        self._send_async("/emit/log", {"agent": self.agent_id, "message": message})


# ---------- EXAMPLE ----------
if __name__ == "__main__":
    import time, random

    falah = AgentReporter("FALAH", bridge_url="http://localhost:8080")
    aurix = AgentReporter("AURIX", bridge_url="http://localhost:8080")
    bayan = AgentReporter("BAYAN", bridge_url="http://localhost:8080")

    print("Simulating MONI agent activity. Ctrl+C to stop.")
    while True:
        falah.update(pct=random.randint(20, 100), task="rebalancing portfolio", detail="JII coverage 92%")
        falah.log(f"checked {random.randint(40, 60)} sharia tickers")
        time.sleep(2)

        aurix.update(pct=random.randint(0, 30), task="benford scan", detail="dataset Q1 BPKH")
        aurix.log(f"chi-square {random.uniform(2, 15):.2f}")
        time.sleep(2)

        bayan.update(pct=random.randint(50, 100), task='"sukuk regulation"', detail="42 matches")
        bayan.log(f"retrieved {random.randint(5, 20)} relevant chunks")
        time.sleep(2)
