import { useState, useEffect, useRef } from 'react';
import { AGENTS } from '../agents/registry.js';
import { genSpark, clamp } from '../lib/utils.js';

/**
 * useAgentStream
 * ----------------
 * Subscribes to live agent telemetry. Falls back to mock data if no WS URL.
 *
 * Backend contract (WebSocket message):
 *   { type: 'agent_update', id: 'codex', pct: 78, task: '...', detail: '...' }
 *   { type: 'log', agent: 'forge', message: 'freed 2.1GB ~/Downloads' }
 *   { type: 'speaking_state', isSpeaking: true }
 *
 * To enable real backend, set VITE_WS_URL=ws://your-vps:8080/agents
 */
export function useAgentStream() {
  const [agents, setAgents] = useState(AGENTS);
  const [sparks, setSparks] = useState(() => AGENTS.map((_, i) => genSpark(i)));
  const [logs, setLogs] = useState([
    '[11:08:32] codex • token refresh wrapper drafted',
    '[11:08:14] atlas • indexed 247 pgsql jsonb pages',
    '[11:07:55] forge • freed 2.1GB ~/Downloads',
    '[11:07:21] muse • generation step 38/40',
    '[11:06:48] echo • mic level -42dB stable',
    '[11:06:12] sentry • all systems nominal',
  ]);
  const [isSpeaking, setIsSpeaking] = useState(true);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);

  useEffect(() => {
    const wsUrl = import.meta.env.VITE_WS_URL;

    // ----- REAL BACKEND PATH -----
    if (wsUrl) {
      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;
        ws.onopen = () => setConnected(true);
        ws.onclose = () => setConnected(false);
        ws.onmessage = (ev) => {
          try {
            const msg = JSON.parse(ev.data);
            if (msg.type === 'agent_update') {
              setAgents((curr) =>
                curr.map((a) =>
                  a.id === msg.id
                    ? { ...a, pct: msg.pct ?? a.pct, task: msg.task ?? a.task, detail: msg.detail ?? a.detail }
                    : a
                )
              );
            } else if (msg.type === 'log') {
              setLogs((curr) => [`[${new Date().toTimeString().slice(0, 8)}] ${msg.agent} • ${msg.message}`, ...curr].slice(0, 8));
            } else if (msg.type === 'speaking_state') {
              setIsSpeaking(!!msg.isSpeaking);
            }
          } catch {}
        };
        return () => ws.close();
      } catch (e) {
        console.warn('[MSH] WS connection failed, falling back to mock', e);
      }
    }

    // ----- MOCK DATA PATH -----
    const sparkInterval = setInterval(() => {
      setSparks(AGENTS.map((_, idx) => genSpark(idx + Math.random() * 10)));
    }, 2200);

    const pctInterval = setInterval(() => {
      setAgents((curr) =>
        curr.map((a) => ({
          ...a,
          pct: clamp(a.pct + (Math.random() - 0.45) * 8, 0, 100),
        }))
      );
    }, 1800);

    const speakInterval = setInterval(() => setIsSpeaking((s) => !s), 5000);

    return () => {
      clearInterval(sparkInterval);
      clearInterval(pctInterval);
      clearInterval(speakInterval);
    };
  }, []);

  return { agents, sparks, logs, isSpeaking, connected };
}
