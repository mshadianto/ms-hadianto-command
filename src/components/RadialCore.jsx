import React, { useState, useEffect, useRef } from 'react';

export default function RadialCore({ theme, isSpeaking }) {
  const [tick, setTick] = useState(0);
  const rafRef = useRef();

  useEffect(() => {
    let last = performance.now();
    const loop = (now) => {
      if (now - last > 80) {
        setTick((t) => t + 1);
        last = now;
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const accent = theme.accent;
  const dim = theme.textDim;
  const SIZE = 380;
  const cx = SIZE / 2;
  const cy = SIZE / 2;

  // 60 ticks
  const ticks = [];
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const r1 = 175;
    const r2 = i % 5 === 0 ? 156 : 165;
    const x1 = cx + Math.cos(angle) * r1;
    const y1 = cy + Math.sin(angle) * r1;
    const x2 = cx + Math.cos(angle) * r2;
    const y2 = cy + Math.sin(angle) * r2;
    ticks.push(
      <line
        key={`t-${i}`}
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={i % 5 === 0 ? accent : dim}
        strokeWidth={i % 5 === 0 ? 1.5 : 0.8}
        opacity={i % 5 === 0 ? 0.7 : 0.35}
      />
    );
  }

  // Cardinal labels (N, E, S, W)
  const cardinals = [
    { angle: -90, label: '00' },
    { angle: 0, label: '15' },
    { angle: 90, label: '30' },
    { angle: 180, label: '45' },
  ];

  // Audio bars
  const waveBars = [];
  const barCount = 60;
  for (let i = 0; i < barCount; i++) {
    const angle = (i / barCount) * Math.PI * 2 - Math.PI / 2;
    const phase = Math.sin(tick * 0.18 + i * 0.5) * 0.5 + 0.5;
    const phase2 = Math.cos(tick * 0.12 + i * 0.3) * 0.5 + 0.5;
    const len = 5 + (phase * 0.7 + phase2 * 0.3) * (isSpeaking ? 26 : 9);
    const r1 = 98;
    const r2 = r1 + len;
    const x1 = cx + Math.cos(angle) * r1;
    const y1 = cy + Math.sin(angle) * r1;
    const x2 = cx + Math.cos(angle) * r2;
    const y2 = cy + Math.sin(angle) * r2;
    waveBars.push(
      <line
        key={`w-${i}`}
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={accent}
        strokeWidth="2"
        strokeLinecap="round"
        opacity={0.3 + phase * 0.6}
      />
    );
  }

  const rotation = (tick * 0.6) % 360;
  const counterRotation = (-tick * 0.4) % 360;

  return (
    <div style={{ position: 'relative', width: SIZE, height: SIZE, filter: theme.glowFilter }}>
      <svg width={SIZE} height={SIZE} style={{ overflow: 'visible' }}>
        <defs>
          <radialGradient id="coreGlow">
            <stop offset="0%" stopColor={accent} stopOpacity="0.25" />
            <stop offset="60%" stopColor={accent} stopOpacity="0.05" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer glow halo */}
        <circle cx={cx} cy={cy} r="180" fill="url(#coreGlow)" />

        {/* Outer rotating dashed ring */}
        <g transform={`rotate(${rotation} ${cx} ${cy})`}>
          <circle cx={cx} cy={cy} r="186" fill="none" stroke={accent} strokeWidth="0.8" opacity="0.3" strokeDasharray="2 6" />
        </g>

        {/* Counter-rotating mid ring */}
        <g transform={`rotate(${counterRotation * 1.5} ${cx} ${cy})`}>
          <circle cx={cx} cy={cy} r="148" fill="none" stroke={dim} strokeWidth="0.8" opacity="0.4" strokeDasharray="20 8" />
        </g>

        {/* Tick ring */}
        <g>{ticks}</g>

        {/* Cardinal labels */}
        {cardinals.map((c) => {
          const a = (c.angle / 180) * Math.PI;
          const r = 142;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r + 3;
          return (
            <text
              key={c.label}
              x={x} y={y}
              fill={dim}
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
              opacity="0.7"
            >
              {c.label}
            </text>
          );
        })}

        {/* Audio bars */}
        <g>{waveBars}</g>

        {/* Inner ring */}
        <circle cx={cx} cy={cy} r="80" fill="none" stroke={accent} strokeWidth="1" opacity="0.45" />
        <circle cx={cx} cy={cy} r="64" fill="none" stroke={accent} strokeWidth="0.6" opacity="0.25" />

        {/* Spinning inner accent dot */}
        <g transform={`rotate(${rotation * 3} ${cx} ${cy})`}>
          <circle cx={cx + 80} cy={cy} r="2.5" fill={accent} />
        </g>
        <g transform={`rotate(${-rotation * 2} ${cx} ${cy})`}>
          <circle cx={cx + 64} cy={cy} r="1.5" fill={accent} opacity="0.7" />
        </g>

        {/* Crosshair */}
        <line x1={cx - 8} y1={cy} x2={cx - 28} y2={cy} stroke={dim} strokeWidth="0.5" opacity="0.5" />
        <line x1={cx + 8} y1={cy} x2={cx + 28} y2={cy} stroke={dim} strokeWidth="0.5" opacity="0.5" />
        <line x1={cx} y1={cy - 8} x2={cx} y2={cy - 28} stroke={dim} strokeWidth="0.5" opacity="0.5" />
        <line x1={cx} y1={cy + 8} x2={cx} y2={cy + 28} stroke={dim} strokeWidth="0.5" opacity="0.5" />

        {/* Center label */}
        <text
          x={cx} y={cy - 4}
          fill={theme.coreText}
          fontSize={theme.coreLabel.length > 5 ? 16 : 22}
          fontWeight="500"
          fontFamily="JetBrains Mono, monospace"
          textAnchor="middle"
          letterSpacing="3"
        >
          {theme.coreLabel}
        </text>
        <text
          x={cx} y={cy + 18}
          fill={theme.textDim}
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
          textAnchor="middle"
          letterSpacing="3"
        >
          {theme.coreSub}
        </text>

        {/* Status indicator dot */}
        <circle cx={cx} cy={cy + 32} r="3" fill={accent} className={isSpeaking ? 'pulse' : ''} />
      </svg>

      {/* Floating meta labels */}
      <div style={{
        position: 'absolute', top: -28, left: '50%', transform: 'translateX(-50%)',
        color: theme.textDim, fontSize: 10, letterSpacing: 3, whiteSpace: 'nowrap',
      }}>
        ▸ WAKE WORD ▸ "{theme.wakeWord.toUpperCase()}" ▸
      </div>
      <div style={{ position: 'absolute', top: 30, left: -8, color: theme.textDim, fontSize: 9, letterSpacing: 1 }}>
        MODEL
      </div>
      <div style={{ position: 'absolute', top: 44, left: -8, color: theme.text, fontSize: 11 }}>
        claude-haiku-4.5
      </div>
      <div style={{ position: 'absolute', top: 30, right: -8, color: theme.textDim, fontSize: 9, letterSpacing: 1 }}>
        CTX
      </div>
      <div style={{ position: 'absolute', top: 44, right: -8, color: theme.text, fontSize: 11 }}>
        42.1k / 200k
      </div>
      <div style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', color: theme.textDim, fontSize: 9, letterSpacing: 2 }}>
        {isSpeaking ? '◉ PROCESSING' : '○ READY'}
      </div>
    </div>
  );
}
