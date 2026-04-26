import React from 'react';
import { useTickingClock } from '../hooks/useTickingClock.js';
import { fadeColor } from '../lib/utils.js';

export default function TopBar({ theme, onToggleTheme, isSpeaking, connected }) {
  const time = useTickingClock();
  const t = time.toTimeString().slice(0, 8);
  const d = time.toDateString().slice(4);

  const metrics = [
    { label: '5 ACTIVE', dim: false },
    { label: '2 WAITING', dim: true },
    { label: '5 IDLE', dim: true },
    { label: 'CPU 34%', dim: true },
    { label: 'MEM 12.4G', dim: true },
    { label: 'GPU 41%', dim: true },
    { label: '64°', dim: true },
    { label: 'NET 41.2M ↑↓4K', dim: true },
    { label: 'LATENCY 184ms', dim: true },
  ];

  return (
    <div className="chrome" style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '6px 16px',
      borderBottom: `1px solid ${fadeColor(theme.accent, 0.2)}`,
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: 11,
      color: theme.text,
      letterSpacing: 1,
      background: theme.panelBg,
    }}>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ color: theme.accent, fontWeight: 600 }}>● {theme.name}</span>
        <span style={{ color: theme.textDim, fontSize: 10 }}>{theme.version}</span>
        {metrics.map((m) => (
          <span key={m.label} style={{ color: m.dim ? theme.textDim : theme.text, fontSize: 10 }}>
            {m.label}
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <span style={{
          color: connected ? theme.accent : theme.textDim,
          fontSize: 10,
        }}>
          {connected ? '◉ LIVE' : '○ MOCK'}
        </span>
        <button
          onClick={onToggleTheme}
          style={{
            background: 'transparent',
            border: `1px solid ${fadeColor(theme.accent, 0.5)}`,
            color: theme.accent,
            fontSize: 10,
            padding: '2px 10px',
            letterSpacing: 1,
            cursor: 'pointer',
            borderRadius: 2,
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          ↻ THEME
        </button>
        <span style={{ color: isSpeaking ? theme.accent : theme.textDim }}>
          <span className={isSpeaking ? 'pulse' : ''}>●</span> {isSpeaking ? 'SPEAKING' : 'IDLE'}
        </span>
        <span style={{ color: theme.textDim, fontSize: 10 }}>{t} {d}</span>
      </div>
    </div>
  );
}
