// ============================================================
// AGENT REGISTRY — 12 specialized agents
// Names inspired by MS Hadianto's MONI/RAQIB/BAYAN ecosystem
// ============================================================

export const AGENTS = [
  {
    id: 'codex',
    role: 'CODING',
    color: '#ff7a4f',
    description: 'Refactors code, ships features, runs tests',
    task: 'api/webhook.py',
    detail: 'POST /events handler',
    pct: 78,
    pos: { row: 0, col: 0 },
    capabilities: ['React', 'FastAPI', 'TypeScript', 'Cloudflare Workers'],
  },
  {
    id: 'atlas',
    role: 'RESEARCH',
    color: '#ff9f3d',
    description: 'Web research, document synthesis, citations',
    task: 'postgres.org/docs',
    detail: 'JSONB performance',
    pct: 31,
    pos: { row: 0, col: 1 },
    capabilities: ['Web search', 'PDF parse', 'Summarization'],
  },
  {
    id: 'forge',
    role: 'AUTOMATION',
    color: '#a8d33e',
    description: 'System cleanup, file ops, scheduled jobs',
    task: 'node_modules',
    detail: 'freed 2.1 GB',
    pct: 100,
    pos: { row: 0, col: 2 },
    capabilities: ['Bash', 'Cron', 'n8n flows'],
  },
  {
    id: 'sentry',
    role: 'SYSTEM',
    color: '#ff4d8a',
    description: 'Health checks, uptime monitoring, alerts',
    task: 'idle',
    detail: 'no active task',
    pct: 100,
    pos: { row: 0, col: 3 },
    capabilities: ['Prometheus', 'Loki', 'Webhook alerts'],
  },
  {
    id: 'bash',
    role: 'SHELL',
    color: '#e0d97e',
    description: 'Direct shell execution on SumoPod VPS',
    task: 'await',
    detail: 'no active task',
    pct: 3,
    pos: { row: 1, col: 0 },
    capabilities: ['SSH', 'Docker', 'Nginx'],
  },
  {
    id: 'maeve',
    role: 'MEMORY',
    color: '#c77dff',
    description: 'Vector recall, semantic search, RAG retrieval',
    task: '"kubernetes setup"',
    detail: '16 matches',
    pct: 60,
    pos: { row: 1, col: 3 },
    capabilities: ['Supabase pgvector', 'Embeddings', 'RAG'],
  },
  {
    id: 'chronos',
    role: 'SCHEDULE',
    color: '#7dd3fc',
    description: 'Calendar, deadlines, timezone-aware planning',
    task: 'Design review',
    detail: 'Thu • Fri',
    pct: 15,
    pos: { row: 2, col: 0 },
    capabilities: ['Google Calendar', 'iCal', 'Reminders'],
  },
  {
    id: 'muse',
    role: 'CREATIVE',
    color: '#f472b6',
    description: 'Image generation, copywriting, visual concepts',
    task: 'Hero image',
    detail: 'seed 3201 • step 40',
    pct: 70,
    pos: { row: 2, col: 3 },
    capabilities: ['SDXL', 'Flux', 'Copy variants'],
  },
  {
    id: 'relay',
    role: 'NETWORK',
    color: '#34d399',
    description: 'Mesh, tunnels, cross-device sync',
    task: 'tailscale',
    detail: '5 peers online',
    pct: 26,
    pos: { row: 3, col: 0 },
    capabilities: ['Tailscale', 'Cloudflare Tunnel', 'WAHA'],
  },
  {
    id: 'prism',
    role: 'DATA',
    color: '#fde047',
    description: 'SQL, analytics, exports, dashboards',
    task: 'idle',
    detail: 'no active task',
    pct: 100,
    pos: { row: 3, col: 1 },
    capabilities: ['D1', 'Postgres', 'CSV/Parquet'],
  },
  {
    id: 'aegis',
    role: 'SECURITY',
    color: '#fb7185',
    description: 'Audit logs, intrusion detection, compliance',
    task: 'await',
    detail: 'no attempts (24h)',
    pct: 7,
    pos: { row: 3, col: 2 },
    capabilities: ['ISO 27001', 'WAF rules', 'Fail2ban'],
  },
  {
    id: 'echo',
    role: 'VOICE I/O',
    color: '#fbbf24',
    description: 'Mic input, TTS output, wake-word detection',
    task: 'mic input',
    detail: 'whisper-large • local',
    pct: 36,
    pos: { row: 3, col: 3 },
    capabilities: ['Whisper', 'Piper TTS', 'VAD'],
  },
];

// Helper: get agent by id
export function getAgent(id) {
  return AGENTS.find((a) => a.id === id);
}

// Status from pct
export function agentStatus(pct) {
  if (pct === 100) return 'idle';
  if (pct >= 50) return 'running';
  if (pct >= 10) return 'starting';
  return 'await';
}
