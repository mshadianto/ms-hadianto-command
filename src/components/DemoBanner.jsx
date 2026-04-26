import React, { useState } from 'react';
import { fadeColor } from '../lib/utils.js';

/**
 * Concept demo banner — only shows when not connected to live backend.
 * Dismissible per session.
 */
export default function DemoBanner({ theme, connected }) {
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem('msh-banner-dismissed') === '1'
  );

  if (connected || dismissed) return null;

  const handleDismiss = () => {
    sessionStorage.setItem('msh-banner-dismissed', '1');
    setDismissed(true);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 36,
      right: 14,
      zIndex: 100,
      maxWidth: 320,
      padding: '10px 14px',
      background: theme.bg,
      border: `1px solid ${fadeColor(theme.accent, 0.5)}`,
      borderLeft: `3px solid ${theme.accent}`,
      borderRadius: 2,
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: 10,
      color: theme.text,
      lineHeight: 1.5,
      boxShadow: `0 0 24px ${fadeColor(theme.accent, 0.15)}`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <span style={{ color: theme.accent, fontWeight: 600, letterSpacing: 1 }}>
          ▸ CONCEPT DEMO
        </span>
        <button
          onClick={handleDismiss}
          style={{
            background: 'transparent',
            border: 'none',
            color: theme.textDim,
            cursor: 'pointer',
            fontSize: 12,
            padding: 0,
            lineHeight: 1,
          }}
          aria-label="Dismiss"
        >✕</button>
      </div>
      <div style={{ color: theme.textDim, marginBottom: 8 }}>
        You're viewing a UI showcase with simulated agent telemetry. Live agents (FALAH · AURIX · BAYAN) coming soon via MONI backend.
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <a
          href="https://github.com/mshadianto/ms-hadianto-command"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: theme.accent,
            textDecoration: 'none',
            fontSize: 10,
            padding: '2px 8px',
            border: `1px solid ${fadeColor(theme.accent, 0.4)}`,
            borderRadius: 2,
          }}
        >★ GITHUB</a>
        <a
          href="https://mshadianto.my.id"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: theme.accent,
            textDecoration: 'none',
            fontSize: 10,
            padding: '2px 8px',
            border: `1px solid ${fadeColor(theme.accent, 0.4)}`,
            borderRadius: 2,
          }}
        >→ ABOUT MSH</a>
      </div>
    </div>
  );
}
