# Deployment Guide

Two tracks, deploy in this order: **A first** (instant showcase), then **B** (when MONI ready).

---

## Track A · Public Showcase

Goal: live demo at `mshadianto.github.io/ms-hadianto-command` — accessible to anyone, runs on mock data.

### Step 1 — Push to GitHub

```bash
cd ms-hadianto-command
git init
git add .
git commit -m "feat: msh command center v0.3.2"
git branch -M main
git remote add origin https://github.com/mshadianto/ms-hadianto-command.git
git push -u origin main
```

### Step 2 — Enable GitHub Pages

1. Go to repo → **Settings** → **Pages**
2. Source: **GitHub Actions**
3. The workflow `.github/workflows/gh-pages.yml` auto-deploys on every push to `main`

After ~2 minutes: live at **https://mshadianto.github.io/ms-hadianto-command/**

### Step 3 (optional) — Also deploy to Cloudflare Pages

For shorter URL `ms-hadianto-command.pages.dev`:

1. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. Pick the repo, framework preset **Vite**, build command `npm run build`, output `dist`
3. Save and deploy

Or via CLI:
```bash
npm run build
npx wrangler pages deploy dist --project-name=ms-hadianto-command
```

**Done.** You now have a live showcase. The Concept Demo banner shows automatically until you wire Track B.

---

## Track B · Connect to MONI (live agents)

Goal: replace mock data with real telemetry from FALAH, AURIX, BAYAN running on SumoPod VPS.

### Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  SumoPod VPS (43.128.106.71)            │
│                                                         │
│   ┌───────────┐      ┌──────────────┐                  │
│   │  FALAH    │──┐   │              │                  │
│   ├───────────┤  │   │  msh-bridge  │  WebSocket :8080 │
│   │  AURIX    │──┼──▶│   (FastAPI)  │─────────────────┐│
│   ├───────────┤  │   │              │                 ││
│   │  BAYAN    │──┘   └──────────────┘                 ││
│   └───────────┘                                       ││
└───────────────────────────────────────────────────────┼┘
                                                        │
                              ┌─────────────────────────▼───────────┐
                              │  Browser — dashboard frontend        │
                              │  VITE_WS_URL=ws://43.128.106.71:8080│
                              └──────────────────────────────────────┘
```

### Step 1 — Deploy bridge to SumoPod

SSH to your VPS:
```bash
ssh user@43.128.106.71
cd /opt
git clone https://github.com/mshadianto/ms-hadianto-command.git
cd ms-hadianto-command/backend
docker compose up -d --build
```

Verify:
```bash
curl http://localhost:8080/
# {"service":"msh-bridge","version":"0.3.2","clients":0,"mapped_agents":["prism","aegis","atlas"]}
```

### Step 2 — Open port 8080 (or proxy via Nginx)

**Option A — direct port (quick & dirty):**
```bash
ufw allow 8080/tcp
```
Frontend connects with `ws://43.128.106.71:8080/agents`.

**Option B — Nginx reverse proxy with TLS (recommended for production):**

```nginx
# /etc/nginx/sites-available/msh-bridge
server {
    listen 443 ssl http2;
    server_name bridge.bpkhlimited.com;   # or your subdomain

    ssl_certificate /etc/letsencrypt/live/bridge.bpkhlimited.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/bridge.bpkhlimited.com/privkey.pem;

    location /agents {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 86400s;
    }

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
    }
}
```

Frontend then uses `wss://bridge.bpkhlimited.com/agents` (note **wss** for TLS).

### Step 3 — Add reporter to your MONI agents

Wherever FALAH/AURIX/BAYAN agents run their work loops, add a few lines:

```python
# In your existing FALAH agent code
from moni_agent_sdk import AgentReporter

reporter = AgentReporter("FALAH", bridge_url="http://localhost:8080")

def rebalance_portfolio():
    reporter.update(pct=10, task="rebalancing portfolio", detail="loading JII data")
    
    tickers = fetch_jii_tickers()
    reporter.log(f"fetched {len(tickers)} sharia tickers")
    reporter.update(pct=40, detail=f"analyzing {len(tickers)} tickers")
    
    weights = optimize(tickers)
    reporter.update(pct=80, detail="computing optimal weights")
    
    apply(weights)
    reporter.update(pct=100, task="idle", detail=f"rebalanced — {len(weights)} positions")
    reporter.log(f"rebalance complete, sharpe={compute_sharpe():.2f}")
```

That's it. Three lines per checkpoint, fire-and-forget, never blocks your agent.

### Step 4 — Update agent mapping (if needed)

In `backend/moni_bridge.py`, edit `MONI_AGENT_MAP`:

```python
MONI_AGENT_MAP = {
    "FALAH":   "prism",    # Sharia wealth → DATA slot
    "AURIX":   "aegis",    # Fraud detection → SECURITY slot
    "BAYAN":   "atlas",    # RAG research → RESEARCH slot
    "DAWWIN":  "codex",    # Audit docs → CODING slot (add this)
    "DALIL":   "maeve",    # Legal RAG → MEMORY slot (add this)
}
```

Restart the bridge:
```bash
docker compose restart msh-bridge
```

### Step 5 — Point frontend at the live bridge

For the deployed dashboard (Cloudflare Pages or GH Pages), set the env var:

**Cloudflare Pages:**
- Dashboard → your project → **Settings** → **Environment variables**
- Add `VITE_WS_URL` = `wss://bridge.bpkhlimited.com/agents`
- Trigger a redeploy

**Local dev:**
```bash
echo "VITE_WS_URL=ws://43.128.106.71:8080/agents" > .env.local
npm run dev
```

When the WebSocket connects, the **Concept Demo** banner disappears automatically and the top bar status changes from `○ MOCK` to `◉ LIVE`.

### Step 6 — Test the burst endpoint

To verify everything works without writing agent code yet:

```bash
curl -X POST http://43.128.106.71:8080/demo/burst
```

Watch the dashboard — you'll see 8 random agent updates ripple through. If those show up, the pipeline is healthy.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| Banner stays visible, top bar says `○ MOCK` | WebSocket can't connect | Check `VITE_WS_URL`, browser console for errors, firewall |
| Mixed content error in browser | Page is HTTPS but WS is `ws://` not `wss://` | Use Nginx + Let's Encrypt for `wss://` |
| Bridge logs but dashboard doesn't update | Agent ID mismatch | Verify `MONI_AGENT_MAP` covers your real agent names |
| Updates lag | Agent calling `update()` synchronously | SDK is already async — make sure you're using the SDK, not raw `requests.post` |

---

## Cost & uptime

- **Track A (showcase):** $0 — GitHub Pages + Cloudflare Pages both free for static sites
- **Track B (bridge):** ~negligible — bridge runs in a single Docker container, ~50MB RAM idle
- **Bandwidth:** WebSocket pings ~1KB/s per connected dashboard; 100 viewers = 100KB/s — well within VPS limits

---

Built by [@mshadianto](https://github.com/mshadianto).
