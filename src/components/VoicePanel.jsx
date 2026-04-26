import React, { useState, useRef, useEffect } from 'react';
import { fadeColor } from '../lib/utils.js';

export default function VoicePanel({ theme, isSpeaking, transcript }) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([transcript]);
  const inputRef = useRef(null);

  const handleSend = () => {
    if (!input.trim()) return;
    const newEntry = {
      user: input,
      assistant: 'Acknowledged. Routing through agent pipeline... [mock response — connect VITE_WS_URL for live]',
    };
    setHistory((h) => [...h, newEntry].slice(-3));
    setInput('');
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') handleSend();
    if (e.key === 'Escape') setInput('');
  };

  // Focus shortcut: /
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div
      style={{
        position: 'relative',
        background: theme.panelBg,
        border: `1px solid ${fadeColor(theme.accent, 0.4)}`,
        padding: '10px 14px',
        borderRadius: 2,
        backdropFilter: 'blur(2px)',
      }}
    >
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 8, fontSize: 10, color: theme.textDim, letterSpacing: 1,
      }}>
        <span>▸ VOICE I/O ▸ WHISPER-LARGE ▸ PIPER-EN ▸ COQUI 0.94 ▸</span>
        <span style={{ color: isSpeaking ? theme.accent : theme.textDim }}>
          <span className={isSpeaking ? 'pulse' : ''}>●</span> {isSpeaking ? 'SPEAKING' : 'IDLE'}
        </span>
      </div>

      <div className="selectable" style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 12, color: theme.text, marginBottom: 8, lineHeight: 1.6,
        maxHeight: 90, overflowY: 'auto',
      }}>
        {history.map((entry, i) => (
          <div key={i} style={{ marginBottom: 4 }}>
            <div><span style={{ color: theme.textDim }}>you ▸</span> {entry.user}</div>
            <div><span style={{ color: theme.accent }}>msh ▸</span> {entry.assistant}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
        {['YES', 'NO', 'CANCEL', 'EXPAND', 'ROUTE › CODEX'].map((b) => (
          <button
            key={b}
            onClick={() => setInput(b.toLowerCase())}
            style={{
              background: 'transparent',
              border: `1px solid ${fadeColor(theme.accent, 0.4)}`,
              color: theme.text,
              padding: '3px 10px',
              fontSize: 10,
              letterSpacing: 1,
              cursor: 'pointer',
              borderRadius: 2,
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => {
              e.target.style.background = fadeColor(theme.accent, 0.15);
              e.target.style.borderColor = theme.accent;
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'transparent';
              e.target.style.borderColor = fadeColor(theme.accent, 0.4);
            }}
          >
            {b}
          </button>
        ))}
      </div>

      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        paddingTop: 6, borderTop: `1px solid ${fadeColor(theme.accent, 0.2)}`,
      }}>
        <div style={{
          width: 26, height: 26, borderRadius: '50%',
          border: `1px solid ${theme.accent}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: theme.accent, fontSize: 12, flexShrink: 0,
        }} className={isSpeaking ? 'pulse' : ''}>
          ◉
        </div>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="or type a command…  (press / to focus)"
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: theme.text,
            fontSize: 11,
            fontFamily: "'JetBrains Mono', monospace",
          }}
        />
        <span style={{ color: theme.textDim, fontSize: 9, letterSpacing: 1 }}>↵ SEND • ⎋ CANCEL</span>
      </div>
    </div>
  );
}
