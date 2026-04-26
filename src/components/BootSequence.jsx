import React, { useState, useEffect } from 'react';

const BOOT_LINES = [
  '[ OK ] MSH KERNEL v0.3.2 loaded',
  '[ OK ] mounting /agents',
  '[ OK ] codex.service        ... started',
  '[ OK ] atlas.service        ... started',
  '[ OK ] forge.service        ... started',
  '[ OK ] sentry.service       ... started',
  '[ OK ] bash.service         ... started',
  '[ OK ] maeve.service        ... started',
  '[ OK ] chronos.service      ... started',
  '[ OK ] muse.service         ... started',
  '[ OK ] relay.service        ... started',
  '[ OK ] prism.service        ... started',
  '[ OK ] aegis.service        ... started',
  '[ OK ] echo.service         ... started',
  '[ OK ] loading wake-word model: hey-msh.onnx',
  '[ OK ] connecting to claude-haiku-4.5',
  '[ OK ] context window: 200k tokens',
  '[ OK ] voice pipeline: whisper-large > piper-en',
  '[ OK ] all systems nominal',
  '',
  'welcome back, hadianto.',
];

export default function BootSequence({ onDone }) {
  const [lines, setLines] = useState([]);

  useEffect(() => {
    let cancelled = false;
    let i = 0;
    const tick = () => {
      if (cancelled) return;
      if (i >= BOOT_LINES.length) {
        setTimeout(() => !cancelled && onDone(), 600);
        return;
      }
      setLines((prev) => [...prev, BOOT_LINES[i]]);
      i++;
      setTimeout(tick, i < 14 ? 60 : 120);
    };
    tick();
    return () => { cancelled = true; };
  }, [onDone]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#0a0805',
        color: '#ff9933',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 12,
        padding: '40px',
        zIndex: 10000,
        overflow: 'hidden',
      }}
    >
      <div style={{ marginBottom: 20, fontSize: 14, color: '#ffb347' }}>
        ▸ MS HADIANTO COMMAND CENTER ▸ booting...
      </div>
      {lines.map((l, i) => (
        <div
          key={i}
          style={{
            color: l.startsWith('[ OK ]') ? '#a8d33e' : (l.includes('welcome') ? '#ffb347' : '#f4d59a'),
            opacity: 0,
            animation: `boot-fade-in 0.2s ease-out forwards`,
            lineHeight: 1.5,
          }}
        >
          {l || '\u00A0'}
        </div>
      ))}
      <span style={{ color: '#ff9933', display: 'inline-block', marginTop: 4 }} className="blink">█</span>
    </div>
  );
}
