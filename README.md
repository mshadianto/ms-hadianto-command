# MS Hadianto Command Center

> Multi-agent terminal dashboard for orchestrating AI agents across audit, GRC, and Islamic finance workflows.

```
▸ HADIANTO v0.3.2 ▸ 5 ACTIVE ▸ 12 AGENTS ▸ claude-haiku-4.5
```

A voice-driven, OpenClaw-style command center inspired by sci-fi terminal aesthetics. Built as a frontend for the MONI multi-agent backend or any compatible WebSocket-driven agent runtime.

## Features

- **12 specialized agents** with personality — Codex, Atlas, Forge, Sentry, Bash, Maeve, Chronos, Muse, Relay, Prism, Aegis, Echo
- **Dual theme** — HADIANTO (warm amber) and MSH SYSTEM (cool cyan), toggle with `T` key
- **Animated radial core** — multi-layer SVG with audio waveform that reacts to speaking state
- **Voice I/O panel** — wake word, transcript, and command-line input (focus with `/`)
- **Click any agent** to open detail modal with logs, capabilities, and runtime controls
- **Boot sequence** — terminal-style startup animation
- **CRT scanlines & flicker** — because we have taste
- **Mock data by default**, real WebSocket adapter built in
- **Theme persistence** via localStorage

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:5173 — boot sequence runs once per session.

## Deployment

This project ships with a **two-track deployment** approach:

- **Track A — Public showcase** (instant, $0): GitHub Pages + Cloudflare Pages, runs on mock data
- **Track B — Live MONI integration**: FastAPI bridge on SumoPod VPS connects real FALAH / AURIX / BAYAN agents

See [**DEPLOYMENT.md**](./DEPLOYMENT.md) for step-by-step instructions for both tracks.

```
ms-hadianto-command/
├── src/                    # React frontend
└── backend/                # FastAPI bridge for MONI integration
    ├── moni_bridge.py      # WebSocket relay
    ├── moni_agent_sdk.py   # Drop-in client for MONI agents
    └── docker-compose.yml  # One-command deploy
```

## Wiring to real backend

The app ships with a mock data engine. To connect to your live agent backend (e.g. MONI on SumoPod VPS), set:

```bash
# .env.local
VITE_WS_URL=ws://43.128.106.71:8080/agents
```

### WebSocket message contract

The backend should send JSON messages over WebSocket:

```json
{ "type": "agent_update", "id": "codex", "pct": 78, "task": "api/webhook.py", "detail": "POST /events handler" }
{ "type": "log", "agent": "forge", "message": "freed 2.1GB ~/Downloads" }
{ "type": "speaking_state", "isSpeaking": true }
```

The hook `useAgentStream` handles reconnect and falls back to mock data if the URL is unreachable.

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| `T` | Toggle theme |
| `/` | Focus command input |
| `↵` | Send command |
| `⎋` | Cancel / close modal |
| Click agent | Open detail inspector |

## Deploy to Cloudflare Pages

```bash
npm run build
npm run deploy:pages
```

Or push to `main` — the included GitHub Action auto-deploys. You'll need to set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repo secrets.

## Architecture

```
src/
├── App.jsx                    # Main orchestrator
├── main.jsx                   # Entry
├── core/
│   └── themes.js              # Theme palettes (HADIANTO / MSH SYSTEM)
├── agents/
│   └── registry.js            # 12-agent spec
├── hooks/
│   ├── useAgentStream.js      # WS adapter + mock fallback
│   └── useTickingClock.js
├── components/
│   ├── BootSequence.jsx       # Terminal startup
│   ├── TopBar.jsx             # System metrics chrome
│   ├── AgentPanel.jsx         # Single agent cell
│   ├── AgentModal.jsx         # Detail inspector (click to open)
│   ├── RadialCore.jsx         # Animated SVG centerpiece
│   ├── VoicePanel.jsx         # Voice I/O + command input
│   ├── QueueSidebar.jsx       # Left: tasks + schedule
│   ├── RosterSidebar.jsx      # Right: agent stats summary
│   ├── LogStrip.jsx           # Bottom log feed
│   └── Sparkline.jsx          # Reusable mini chart
├── lib/
│   └── utils.js
└── styles/
    └── global.css             # CRT effects, scrollbars, animations
```

## Roadmap

- [ ] Real-time voice input via Web Speech API + Whisper
- [ ] Agent routing rules (declarative YAML)
- [ ] Persistent agent memory via Supabase pgvector
- [ ] Multi-tenant deployment (per-user agent rosters)
- [ ] Mobile companion view
- [ ] PWA + offline mode

## Author

Built by **MS Hadianto** ([@mshadianto](https://github.com/mshadianto)) — Audit Committee @ BPKH, AI-powered builder, #1 Compliance Creator Indonesia 2025.

> Curious → Coding → Deploy → Repeat.

## License

MIT
