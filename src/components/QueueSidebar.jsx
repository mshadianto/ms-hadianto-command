import React from 'react';

const QUEUE = [
  { id: 'CODEX', desc: 'Ship session refactor to staging' },
  { id: 'ATLAS', desc: 'Summarize vector db benchmarks' },
  { id: 'FORGE', desc: 'Clean ~/Downloads > 30d' },
  { id: 'MUSE', desc: 'Draft blog: orbital UIs' },
  { id: 'PRISM', desc: 'Q1 cohort revenue export' },
];

const SCHEDULE = [
  { time: '10:30', task: 'Standup' },
  { time: '13:00', task: '1:1 Maya' },
  { time: '14:00', task: 'Deep work' },
  { time: '16:30', task: 'Design review' },
];

export default function QueueSidebar({ theme }) {
  return (
    <div style={{ fontFamily: "'JetBrains Mono', monospace" }}>
      <div style={{ color: theme.accent, fontSize: 10, letterSpacing: 2, marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
        <span>▸ QUEUE</span>
        <span style={{ color: theme.textDim }}>{QUEUE.length} PENDING</span>
      </div>
      {QUEUE.map((q, i) => (
        <div
          key={i}
          style={{
            marginBottom: 10,
            paddingLeft: 8,
            borderLeft: `2px solid ${theme.accent}55`,
            cursor: 'pointer',
            transition: 'border-color 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderLeftColor = theme.accent; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderLeftColor = `${theme.accent}55`; }}
        >
          <div style={{ color: theme.accent, fontSize: 10 }}>● {q.id}</div>
          <div style={{ color: theme.text, fontSize: 10, lineHeight: 1.4 }}>{q.desc}</div>
        </div>
      ))}

      <div style={{ color: theme.accent, fontSize: 10, letterSpacing: 2, margin: '16px 0 8px', display: 'flex', justifyContent: 'space-between' }}>
        <span>▸ SCHEDULE</span>
        <span style={{ color: theme.textDim }}>NEXT 5H</span>
      </div>
      {SCHEDULE.map((s, i) => (
        <div key={i} style={{ display: 'flex', gap: 8, fontSize: 10, color: theme.text, marginBottom: 4 }}>
          <span style={{ color: theme.textDim }}>{s.time}</span>
          <span>▸ {s.task}</span>
        </div>
      ))}

      <button style={{
        marginTop: 12,
        background: 'transparent',
        color: theme.accent,
        fontSize: 10,
        padding: '4px 8px',
        border: `1px solid ${theme.accent}66`,
        cursor: 'pointer',
        fontFamily: "'JetBrains Mono', monospace",
        letterSpacing: 1,
      }}>
        + assign task…
      </button>
    </div>
  );
}
