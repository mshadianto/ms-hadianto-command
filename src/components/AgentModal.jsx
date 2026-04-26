import React, { useEffect } from 'react';
import { fadeColor } from '../lib/utils.js';
import Sparkline from './Sparkline.jsx';

export default function AgentModal({ agent, theme, sparkData, onClose }) {
  // Close on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!agent) return null;

  const sampleLogs = [
    `[INFO]  Spawned agent ${agent.id.toUpperCase()} on PID ${1000 + agent.pos.row * 4 + agent.pos.col}`,
    `[INFO]  Loaded capabilities: ${agent.capabilities.join(', ')}`,
    `[INFO]  Connected to claude-haiku-4.5`,
    `[OK]    Task accepted: ${agent.task}`,
    `[INFO]  ${agent.detail}`,
    `[OK]    Heartbeat: 200 OK`,
    `[INFO]  Memory: 142MB / 512MB`,
    `[INFO]  Streaming response chunk 4/7...`,
  ];

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        fontFamily: "'JetBrains Mono', monospace",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 720,
          maxWidth: '92vw',
          maxHeight: '85vh',
          background: theme.bg,
          border: `1px solid ${agent.color}`,
          borderRadius: 2,
          padding: '20px 24px',
          color: theme.text,
          boxShadow: `0 0 60px ${fadeColor(agent.color, 0.3)}, 0 0 0 1px ${fadeColor(agent.color, 0.15)} inset`,
          overflow: 'auto',
        }}
      >
        {/* Corner brackets */}
        {['tl', 'tr', 'bl', 'br'].map((c) => (
          <span
            key={c}
            style={{
              position: 'absolute',
              width: 14,
              height: 14,
              borderColor: agent.color,
              borderStyle: 'solid',
              borderWidth: 0,
              ...(c === 'tl' && { top: -1, left: -1, borderTopWidth: 2, borderLeftWidth: 2 }),
              ...(c === 'tr' && { top: -1, right: -1, borderTopWidth: 2, borderRightWidth: 2 }),
              ...(c === 'bl' && { bottom: -1, left: -1, borderBottomWidth: 2, borderLeftWidth: 2 }),
              ...(c === 'br' && { bottom: -1, right: -1, borderBottomWidth: 2, borderRightWidth: 2 }),
            }}
          />
        ))}

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
          <div>
            <div style={{ color: agent.color, fontSize: 22, fontWeight: 600, letterSpacing: 2 }}>
              ▸ {agent.id.toUpperCase()}
            </div>
            <div style={{ color: theme.textDim, fontSize: 11, marginTop: 4, letterSpacing: 1 }}>
              {agent.role} AGENT — {agent.description}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: `1px solid ${fadeColor(agent.color, 0.5)}`,
              color: agent.color,
              padding: '4px 10px',
              fontSize: 10,
              cursor: 'pointer',
              fontFamily: 'inherit',
              letterSpacing: 1,
            }}
          >
            ✕ CLOSE [ESC]
          </button>
        </div>

        {/* Stats grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 12,
          marginBottom: 20,
        }}>
          <Stat label="STATUS" value={agent.pct === 100 ? 'IDLE' : 'RUNNING'} color={agent.color} theme={theme} />
          <Stat label="PROGRESS" value={`${Math.round(agent.pct)}%`} color={agent.color} theme={theme} />
          <Stat label="TOKENS" value="16.2k" color={agent.color} theme={theme} />
          <Stat label="COST" value="$0.13" color={agent.color} theme={theme} />
        </div>

        {/* Current task */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ color: theme.textDim, fontSize: 10, letterSpacing: 2, marginBottom: 6 }}>▸ CURRENT TASK</div>
          <div style={{
            padding: '10px 12px',
            background: fadeColor(agent.color, 0.05),
            borderLeft: `2px solid ${agent.color}`,
            fontSize: 12,
          }}>
            <div style={{ color: theme.text }}>{agent.task}</div>
            <div style={{ color: theme.textDim, fontSize: 11, marginTop: 2 }}>{agent.detail}</div>
          </div>
        </div>

        {/* Sparkline trend */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ color: theme.textDim, fontSize: 10, letterSpacing: 2, marginBottom: 6 }}>▸ ACTIVITY (24h)</div>
          <div style={{ background: fadeColor(agent.color, 0.04), padding: 12, borderRadius: 2 }}>
            <Sparkline data={sparkData || Array(24).fill(0.5)} color={agent.color} width={640} height={50} fill />
          </div>
        </div>

        {/* Capabilities */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ color: theme.textDim, fontSize: 10, letterSpacing: 2, marginBottom: 6 }}>▸ CAPABILITIES</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {agent.capabilities.map((cap) => (
              <span
                key={cap}
                style={{
                  padding: '3px 10px',
                  border: `1px solid ${fadeColor(agent.color, 0.4)}`,
                  fontSize: 10,
                  color: theme.text,
                  borderRadius: 2,
                }}
              >
                {cap}
              </span>
            ))}
          </div>
        </div>

        {/* Logs */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ color: theme.textDim, fontSize: 10, letterSpacing: 2, marginBottom: 6 }}>▸ AGENT LOG</div>
          <div className="selectable" style={{
            background: '#000',
            padding: '10px 12px',
            border: `1px solid ${fadeColor(agent.color, 0.2)}`,
            fontSize: 10,
            lineHeight: 1.6,
            maxHeight: 140,
            overflowY: 'auto',
          }}>
            {sampleLogs.map((l, i) => (
              <div key={i} style={{
                color: l.startsWith('[OK]') ? '#a8d33e' : l.startsWith('[INFO]') ? theme.text : theme.textDim,
              }}>
                {l}
              </div>
            ))}
            <span style={{ color: agent.color }} className="blink">█</span>
          </div>
        </div>

        {/* Action bar */}
        <div style={{
          display: 'flex',
          gap: 8,
          paddingTop: 12,
          borderTop: `1px solid ${fadeColor(agent.color, 0.2)}`,
        }}>
          {['PAUSE', 'RESTART', 'KILL', 'EXPORT LOG', 'ROUTE TO ME'].map((b) => (
            <button
              key={b}
              style={{
                background: 'transparent',
                border: `1px solid ${fadeColor(agent.color, 0.4)}`,
                color: theme.text,
                padding: '5px 12px',
                fontSize: 10,
                letterSpacing: 1,
                cursor: 'pointer',
                fontFamily: 'inherit',
                borderRadius: 2,
                transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => {
                e.target.style.background = fadeColor(agent.color, 0.15);
                e.target.style.borderColor = agent.color;
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'transparent';
                e.target.style.borderColor = fadeColor(agent.color, 0.4);
              }}
            >
              {b}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, color, theme }) {
  return (
    <div style={{
      padding: '10px 12px',
      background: fadeColor(color, 0.05),
      border: `1px solid ${fadeColor(color, 0.2)}`,
      borderRadius: 2,
    }}>
      <div style={{ color: theme.textDim, fontSize: 9, letterSpacing: 2, marginBottom: 4 }}>{label}</div>
      <div style={{ color, fontSize: 16, fontWeight: 600 }}>{value}</div>
    </div>
  );
}
