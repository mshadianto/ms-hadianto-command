import React from 'react';

export default function LogStrip({ theme, logs }) {
  return (
    <div className="selectable" style={{
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: 9,
      color: theme.textMuted,
      lineHeight: 1.5,
      padding: '4px 10px',
      maxHeight: 100,
      overflow: 'hidden',
    }}>
      {logs.map((l, i) => (
        <div key={i} style={{ opacity: 1 - i * 0.13 }}>{l}</div>
      ))}
    </div>
  );
}
