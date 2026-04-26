import React from 'react';
import Sparkline from './Sparkline.jsx';

export default function RosterSidebar({ theme, agents, sparks }) {
  return (
    <div style={{ fontFamily: "'JetBrains Mono', monospace" }}>
      <div style={{ color: theme.accent, fontSize: 10, letterSpacing: 2, marginBottom: 10, display: 'flex', justifyContent: 'space-between' }}>
        <span>▸ ROSTER</span>
        <span style={{ color: theme.textDim }}>{agents.length} AGENTS</span>
      </div>
      {agents.map((a, i) => (
        <div key={a.id} style={{ marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10 }}>
            <span style={{ color: a.color }}>●</span>
            <span style={{ color: theme.text, textTransform: 'capitalize', flex: 1 }}>{a.id}</span>
            <Sparkline data={sparks[i]} color={a.color} width={50} height={10} />
          </div>
          <div style={{ color: theme.textMuted, fontSize: 9, paddingLeft: 14, lineHeight: 1.3 }}>
            {a.detail}
          </div>
        </div>
      ))}

      <div style={{
        marginTop: 14, paddingTop: 10,
        borderTop: `1px solid ${theme.accent}33`,
        fontSize: 10,
      }}>
        <Stat label="TOKENS TODAY" value="1.4M" theme={theme} />
        <Stat label="COST TODAY" value="$8.42" theme={theme} />
        <Stat label="TASKS DONE" value="28" theme={theme} />
        <Stat label="UPTIME" value="4d 12h" theme={theme} />
      </div>
    </div>
  );
}

function Stat({ label, value, theme }) {
  return (
    <div style={{ color: theme.textDim, marginBottom: 4, display: 'flex', justifyContent: 'space-between' }}>
      <span>{label}</span>
      <span style={{ color: theme.text }}>{value}</span>
    </div>
  );
}
