import { motion } from 'framer-motion';
import { Settings, Plus, X, Info } from 'lucide-react';
import { useSettingsStore } from '../store/settingsStore';
import { useKeysStore } from '../store/keysStore';
import { useState } from 'react';

export function SettingsPage() {
  const { theme, setTheme, customPatterns, addPattern, removePattern, defaultKeyId, setDefaultKeyId } =
    useSettingsStore();
  const { keys } = useKeysStore();
  const [patternInput, setPatternInput] = useState('');

  const handleAdd = () => {
    if (patternInput.trim()) {
      addPattern(patternInput.trim());
      setPatternInput('');
    }
  };

  return (
    <div style={{ height: '100vh', overflowY: 'auto', padding: '28px 32px', maxWidth: 640 }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>
          <Settings size={20} style={{ display: 'inline', marginRight: 10, color: 'var(--accent)' }} />
          Settings
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
          Preferences are stored locally in your browser.
        </p>
      </motion.div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Theme */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass" style={{ padding: '20px 24px' }}>
          <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Appearance</h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
            Choose your preferred color theme.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            {(['dark', 'light'] as const).map((t) => (
              <button
                key={t}
                className={theme === t ? 'btn btn-primary' : 'btn btn-ghost'}
                onClick={() => setTheme(t)}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                {t === 'dark' ? '🌙 Dark' : '☀️ Light'} {theme === t && '(active)'}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Info size={10} /> Light mode UI is coming soon — dark mode is the primary theme.
          </div>
        </motion.div>

        {/* Default Key */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass" style={{ padding: '20px 24px' }}>
          <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Default API Key</h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
            Pre-select this key when opening the Analyze page.
          </p>
          <select
            className="input"
            value={defaultKeyId || ''}
            onChange={(e) => setDefaultKeyId(e.target.value || null)}
            style={{ appearance: 'none' }}
          >
            <option value="">No default</option>
            {keys.map((k) => (
              <option key={k.id} value={k.id}>{k.label} ({k.provider})</option>
            ))}
          </select>
        </motion.div>

        {/* Custom Flag Patterns */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass" style={{ padding: '20px 24px' }}>
          <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Global Custom Flag Patterns</h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
            Regex patterns added here are automatically included in all analyses.
          </p>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input
              className="input mono"
              placeholder="e.g. myctf\{[a-f0-9]+\}"
              value={patternInput}
              onChange={(e) => setPatternInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              style={{ flex: 1, fontSize: 12 }}
            />
            <button className="btn btn-ghost" onClick={handleAdd} style={{ padding: '8px 12px' }}>
              <Plus size={14} />
            </button>
          </div>
          {customPatterns.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0' }}>
              No custom patterns yet
            </div>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {customPatterns.map((p) => (
                <div
                  key={p}
                  className="badge mono"
                  style={{
                    background: 'rgba(189,147,249,0.1)',
                    border: '1px solid rgba(189,147,249,0.3)',
                    color: 'var(--purple)',
                    padding: '4px 10px',
                    fontSize: 11,
                    gap: 8,
                  }}
                >
                  {p}
                  <button
                    onClick={() => removePattern(p)}
                    style={{ cursor: 'pointer', opacity: 0.6, hover: { opacity: 1 } } as React.CSSProperties}
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* About */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass" style={{ padding: '20px 24px' }}>
          <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>About FlagFinder AI</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
            {[
              ['Version', '1.0.0 (Phase 1 MVP)'],
              ['License', 'MIT'],
              ['Backend', 'Node.js + Express'],
              ['Frontend', 'React 18 + Vite'],
              ['Database', 'SQLite (AES-256)'],
              ['Status', 'Ready for GitHub'],
            ].map(([k, v]) => (
              <div key={k} style={{ fontSize: 12 }}>
                <span style={{ color: 'var(--text-muted)' }}>{k}: </span>
                <span style={{ fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>
          
          <div style={{ borderTop: '1px solid var(--bg-700)', paddingTop: 16 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, color: 'var(--accent)' }}>Developer</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 12 }}>
              Built with passion for CTFs and AI-assisted reverse engineering. 
              Always hunting for the next flag.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <a href="https://github.com/xoker" target="_blank" rel="noreferrer" className="btn btn-ghost" style={{ fontSize: 11, padding: '4px 10px' }}>
                GitHub
              </a>
              <a href="#" target="_blank" rel="noreferrer" className="btn btn-ghost" style={{ fontSize: 11, padding: '4px 10px' }}>
                Portfolio
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
