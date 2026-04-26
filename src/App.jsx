import React, { useState, useEffect, useMemo } from 'react';
import { THEMES } from './core/themes.js';
import { AGENTS } from './agents/registry.js';
import { useAgentStream } from './hooks/useAgentStream.js';

import BootSequence from './components/BootSequence.jsx';
import TopBar from './components/TopBar.jsx';
import AgentPanel from './components/AgentPanel.jsx';
import RadialCore from './components/RadialCore.jsx';
import VoicePanel from './components/VoicePanel.jsx';
import QueueSidebar from './components/QueueSidebar.jsx';
import RosterSidebar from './components/RosterSidebar.jsx';
import LogStrip from './components/LogStrip.jsx';
import AgentModal from './components/AgentModal.jsx';
import DemoBanner from './components/DemoBanner.jsx';

const TRANSCRIPT_DEFAULT = {
  user: 'hey msh, what is codex working on?',
  assistant: "Codex is refactoring auth/session.ts. It's finishing the token refresh logic — about two minutes out.",
};

export default function App() {
  const [booted, setBooted] = useState(false);
  const [themeKey, setThemeKey] = useState('hadianto');
  const [selectedAgentId, setSelectedAgentId] = useState(null);

  const theme = THEMES[themeKey];
  const { agents, sparks, logs, isSpeaking, connected } = useAgentStream();

  // Persist theme choice
  useEffect(() => {
    const saved = localStorage.getItem('msh-theme');
    if (saved && THEMES[saved]) setThemeKey(saved);
  }, []);
  useEffect(() => {
    localStorage.setItem('msh-theme', themeKey);
  }, [themeKey]);

  // Skip boot if already booted in this session
  useEffect(() => {
    if (sessionStorage.getItem('msh-booted')) setBooted(true);
  }, []);
  const handleBootDone = () => {
    sessionStorage.setItem('msh-booted', '1');
    setBooted(true);
  };

  // Keyboard: T toggles theme, ESC closes modal
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 't' || e.key === 'T') {
        setThemeKey((k) => (k === 'hadianto' ? 'msh_system' : 'hadianto'));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const grid = useMemo(() => {
    const g = Array.from({ length: 4 }, () => Array(4).fill(null));
    agents.forEach((a) => {
      if (a.pos) g[a.pos.row][a.pos.col] = a;
    });
    return g;
  }, [agents]);

  const selectedAgent = selectedAgentId ? agents.find((a) => a.id === selectedAgentId) : null;
  const selectedSparkData = selectedAgent ? sparks[agents.indexOf(selectedAgent)] : null;

  if (!booted) return <BootSequence onDone={handleBootDone} />;

  return (
    <>
      <div
        style={{
          background: theme.bg,
          height: '100vh',
          color: theme.text,
          fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          backgroundImage: `linear-gradient(${theme.grid} 1px, transparent 1px), linear-gradient(90deg, ${theme.grid} 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <TopBar
          theme={theme}
          isSpeaking={isSpeaking}
          connected={connected}
          onToggleTheme={() => setThemeKey(themeKey === 'hadianto' ? 'msh_system' : 'hadianto')}
        />

        <div style={{
          display: 'grid',
          gridTemplateColumns: '180px 1fr 200px',
          gap: 14,
          padding: 14,
          flex: 1,
          minHeight: 0,
        }}>
          {/* LEFT SIDEBAR */}
          <div style={{ overflowY: 'auto', overflowX: 'hidden' }}>
            <QueueSidebar theme={theme} />
          </div>

          {/* CENTER */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
            <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gridTemplateRows: 'repeat(4, 1fr)',
                gap: 10,
                height: '100%',
              }}>
                {grid.map((row, ri) =>
                  row.map((agent, ci) => {
                    if ((ri === 1 || ri === 2) && (ci === 1 || ci === 2)) return <div key={`${ri}-${ci}`} />;
                    if (!agent) return <div key={`${ri}-${ci}`} />;
                    const idx = agents.indexOf(agent);
                    return (
                      <AgentPanel
                        key={agent.id}
                        agent={agent}
                        theme={theme}
                        sparkData={sparks[idx]}
                        onClick={() => setSelectedAgentId(agent.id)}
                      />
                    );
                  })
                )}
              </div>

              {/* Radial centered */}
              <div style={{
                position: 'absolute',
                top: '50%', left: '50%',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
              }}>
                <RadialCore theme={theme} isSpeaking={isSpeaking} />
              </div>
            </div>

            <VoicePanel theme={theme} isSpeaking={isSpeaking} transcript={TRANSCRIPT_DEFAULT} />
          </div>

          {/* RIGHT SIDEBAR */}
          <div style={{ overflowY: 'auto', overflowX: 'hidden' }}>
            <RosterSidebar theme={theme} agents={agents} sparks={sparks} />
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: 4, left: 14, opacity: 0.55, pointerEvents: 'none' }}>
          <LogStrip theme={theme} logs={logs} />
        </div>
      </div>

      {/* CRT overlay effects */}
      <div className="crt-overlay" />
      <div className="crt-flicker" />

      {/* Concept demo banner (only shows when not connected to live backend) */}
      <DemoBanner theme={theme} connected={connected} />

      {/* Agent detail modal */}
      {selectedAgent && (
        <AgentModal
          agent={selectedAgent}
          theme={theme}
          sparkData={selectedSparkData}
          onClose={() => setSelectedAgentId(null)}
        />
      )}
    </>
  );
}
