import React, { useState } from 'react';
import Sparkline from './Sparkline.jsx';
import { fadeColor } from '../lib/utils.js';
import { agentStatus } from '../agents/registry.js';

export default function AgentPanel({ agent, theme, sparkData, onClick }) {
  const [hover, setHover] = useState(false);
  const status = agentStatus(agent.pct);
  const pct = Math.round(agent.pct);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: 'relative',
        padding: '8px 10px 10px',
        background: theme.panelBg,
        border: `1px solid ${fadeColor(agent.color, hover ? 0.85 : 0.45)}`,
        borderRadius: 2,
        cursor: 'pointer',
        transition: 'all 0.18s ease',
        boxShadow: hover
          ? `0 0 14px ${fadeColor(agent.color, 0.28)} inset, 0 0 10px ${fadeColor(agent.color, 0.22)}`
          : `0 0 0 1px ${fadeColor(agent.color, 0.08)} inset`,
        backdropFilter: 'blur(2px)',
      }}
    >
      {/* Corner marks */}
      {['tl', 'tr', 'bl', 'br'].map((c) => (
        <span
          key={c}
          style={{
            position: 'absolute',
            width: 5,
            height: 5,
            borderColor: agent.color,
            borderStyle: 'solid',
            borderWidth: 0,
            ...(c === 'tl' && { top: -1, left: -1, borderTopWidth: 1, borderLeftWidth: 1 }),
            ...(c === 'tr' && { top: -1, right: -1, borderTopWidth: 1, borderRightWidth: 1 }),
            ...(c === 'bl' && { bottom: -1, left: -1, borderBottomWidth: 1, borderLeftWidth: 1 }),
            ...(c === 'br' && { bottom: -1, right: -1, borderBottomWidth: 1, borderRightWidth: 1 }),
          }}
        />
      ))}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <span style={{ color: agent.color, fontSize: 10, letterSpacing: 1, fontWeight: 600 }}>
          ▸ {agent.id.toUpperCase()}
          <span style={{ color: theme.textDim, marginLeft: 6, fontWeight: 400 }}>{agent.role}</span>
        </span>
        <span style={{ color: theme.textDim, fontSize: 9 }}>
          {status === 'running' && <span style={{ color: agent.color }} className="pulse">●</span>}
          {' '}PID {1000 + agent.pos.row * 4 + agent.pos.col}
        </span>
      </div>

      {/* Task */}
      <div style={{ color: theme.text, fontSize: 11, marginBottom: 2, fontFamily: "'JetBrains Mono', monospace" }}>
        {agent.task}
      </div>
      <div style={{ color: theme.textMuted, fontSize: 10, marginBottom: 6, fontFamily: "'JetBrains Mono', monospace" }}>
        {agent.detail}
      </div>

      {/* Sparkline + percent */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
        <Sparkline data={sparkData} color={agent.color} width={120} height={14} fill />
        <span style={{ color: agent.color, fontSize: 10, fontWeight: 600 }}>{pct}%</span>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', color: theme.textMuted, fontSize: 9, marginTop: 4 }}>
        <span>{(16.2 + agent.pos.row + agent.pos.col * 0.3).toFixed(1)}k tok</span>
        <span>${(0.13 + agent.pos.col * 0.02).toFixed(2)}</span>
        <span style={{ color: agent.color, opacity: 0.7 }}>● ●</span>
      </div>

      {/* Hover scan effect */}
      {hover && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '30%',
          height: '100%',
          background: `linear-gradient(90deg, transparent, ${fadeColor(agent.color, 0.15)}, transparent)`,
          animation: 'scan-sweep 1.2s ease-in-out infinite',
          pointerEvents: 'none',
        }} />
      )}
    </div>
  );
}
