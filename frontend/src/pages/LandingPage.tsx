import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Flag, Zap, Shield, Layers, ChevronRight, Terminal, Brain, Lock } from 'lucide-react';

const FEATURES = [
  {
    icon: Brain,
    title: 'Multi-AI Analysis',
    desc: 'OpenAI GPT-4, Anthropic Claude, Google Gemini — use any provider with your own API keys.',
    color: 'var(--accent)',
  },
  {
    icon: Flag,
    title: 'Intelligent Flag Detection',
    desc: 'Regex + entropy scoring pre-scan, then AI-powered deep analysis with confidence scores.',
    color: 'var(--green)',
  },
  {
    icon: Layers,
    title: 'Format Flexibility',
    desc: 'Binary ELF/PE, hex dumps, decompiled C/ASM, PCAP, Base64, and raw text.',
    color: 'var(--purple)',
  },
  {
    icon: Lock,
    title: 'Security-First',
    desc: 'API keys encrypted with AES-256-GCM. Keys never leave your device unencrypted.',
    color: '#ff6b9d',
  },
  {
    icon: Zap,
    title: 'Real-Time Streaming',
    desc: 'Token-by-token SSE streaming for instant results, even on large files.',
    color: 'var(--yellow)',
  },
  {
    icon: Shield,
    title: 'Zero Data Retention',
    desc: 'Analysis history is local-only. No telemetry. No cloud uploads.',
    color: '#50fa7b',
  },
];

const PROVIDERS = [
  { name: 'OpenAI', models: 'GPT-4o, GPT-4 Turbo', color: '#10a37f' },
  { name: 'Anthropic', models: 'Claude 3.5 Sonnet, Opus, Haiku', color: '#d4a853' },
  { name: 'Google', models: 'Gemini 1.5 Pro, Flash', color: '#4285f4' },
];

// Animated terminal demo
const DEMO_LINES = [
  '$ flagfinder analyze ./crackme.elf',
  '[✓] Binary detected: ELF 64-bit LSB',
  '[✓] Extracted 847 strings',
  '[✓] Entropy analysis complete',
  '[~] Running AI analysis (Claude 3.5 Sonnet)...',
  '',
  '  🚩 DETECTED FLAG [99% confidence]',
  '     picoCTF{r3v3rs3_3ng1n33r_4tw_f7b3a21}',
  '',
  '  ⚠  Suspicious string [72%]',
  '     SGVsbG8gV29ybGQ= (Base64 → "Hello World")',
];

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div
      className="hex-bg"
      style={{ height: '100vh', overflowY: 'auto', background: 'var(--bg-900)' }}
    >
      {/* Header */}
      <header
        className="glass"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          borderRadius: 0,
          borderLeft: 0,
          borderRight: 0,
          borderTop: 0,
          padding: '0 40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 60,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #006688, #00c8f0)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Flag size={16} color="white" strokeWidth={2.5} />
          </div>
          <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.02em' }}>
            FlagFinder <span style={{ color: 'var(--accent)' }}>AI</span>
          </span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-ghost" onClick={() => navigate('/dashboard')}>
            Dashboard
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/analyze')}>
            <Zap size={13} /> Start Analyzing
          </button>
        </div>
      </header>

      {/* Hero */}
      <section
        style={{
          maxWidth: 1000,
          margin: '0 auto',
          padding: '80px 40px 60px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 60,
          alignItems: 'center',
        }}
      >
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div
            className="badge"
            style={{
              background: 'rgba(0,212,255,0.1)',
              border: '1px solid rgba(0,212,255,0.3)',
              color: 'var(--accent)',
              marginBottom: 20,
            }}
          >
            <div className="dot-live" style={{ width: 6, height: 6 }} />
            Phase 1 MVP · Now Available
          </div>
          <h1
            style={{
              fontSize: 46,
              fontWeight: 900,
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
              marginBottom: 20,
            }}
          >
            Find CTF Flags
            <br />
            <span className="gradient-text">Instantly with AI</span>
          </h1>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 32 }}>
            Upload binaries, hex dumps, or decompiled code. FlagFinder AI uses multiple AI providers
            to detect flags, decode hidden strings, and explain suspicious patterns in seconds.
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            <button
              className="btn btn-primary"
              style={{ padding: '12px 24px', fontSize: 14 }}
              onClick={() => navigate('/analyze')}
            >
              <Zap size={15} /> Start Analyzing Free
            </button>
            <button
              className="btn btn-ghost"
              style={{ padding: '12px 20px', fontSize: 14 }}
              onClick={() => navigate('/keys')}
            >
              Add API Keys <ChevronRight size={14} />
            </button>
          </div>
          <div style={{ marginTop: 24, display: 'flex', gap: 24 }}>
            {[['95%', 'Accuracy'], ['<3s', 'Analysis Time'], ['10+', 'Flag Formats']].map(
              ([val, lbl]) => (
                <div key={lbl}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent)' }}>{val}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{lbl}</div>
                </div>
              )
            )}
          </div>
        </motion.div>

        {/* Terminal Demo */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div
            className="glass glow-accent scanlines relative"
            style={{ padding: 0, overflow: 'hidden', borderRadius: 12 }}
          >
            <div
              style={{
                background: 'var(--bg-800)',
                padding: '10px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                borderBottom: '1px solid var(--border)',
              }}
            >
              {['#ff5f56', '#ffbd2e', '#27c93f'].map((c) => (
                <div key={c} style={{ width: 11, height: 11, borderRadius: '50%', background: c }} />
              ))}
              <div
                style={{
                  marginLeft: 8,
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  fontFamily: 'JetBrains Mono',
                }}
              >
                <Terminal size={10} style={{ display: 'inline', marginRight: 6 }} />
                flagfinder — zsh
              </div>
            </div>
            <div
              className="mono"
              style={{ padding: '16px 20px', fontSize: 12, lineHeight: 1.8, minHeight: 280 }}
            >
              {DEMO_LINES.map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.15, duration: 0.2 }}
                  style={{
                    color: line.startsWith('  🚩')
                      ? 'var(--green)'
                      : line.startsWith('  ⚠')
                      ? 'var(--yellow)'
                      : line.startsWith('$')
                      ? 'var(--accent)'
                      : line.startsWith('[✓]')
                      ? 'var(--green)'
                      : line.startsWith('[~]')
                      ? 'var(--yellow)'
                      : 'var(--text-secondary)',
                    paddingLeft: line.startsWith('     ') ? 0 : 0,
                  }}
                >
                  {line || '\u00A0'}
                </motion.div>
              ))}
              <motion.span
                className="cursor"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.5 }}
              />
            </div>
          </div>
        </motion.div>
      </section>

      {/* Provider badges */}
      <section style={{ maxWidth: 1000, margin: '0 auto', padding: '0 40px 60px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>
            Supports:
          </span>
          {PROVIDERS.map((p) => (
            <div
              key={p.name}
              className="glass"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 14px',
                borderRadius: 30,
              }}
            >
              <div
                style={{ width: 8, height: 8, borderRadius: '50%', background: p.color }}
              />
              <span style={{ fontSize: 12, fontWeight: 600 }}>{p.name}</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.models}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ maxWidth: 1000, margin: '0 auto', padding: '0 40px 80px' }}>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{
            fontSize: 30,
            fontWeight: 800,
            textAlign: 'center',
            marginBottom: 40,
            letterSpacing: '-0.02em',
          }}
        >
          Everything you need to{' '}
          <span className="gradient-text">crack challenges faster</span>
        </motion.h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
          }}
        >
          {FEATURES.map(({ icon: Icon, title, desc, color }, i) => (
            <motion.div
              key={title}
              className="glass"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4, boxShadow: `0 8px 32px ${color}22` }}
              style={{ padding: '20px 24px' }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: `${color}18`,
                  border: `1px solid ${color}30`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                }}
              >
                <Icon size={18} color={color} />
              </div>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>
                {title}
              </h3>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section
        style={{
          maxWidth: 1000,
          margin: '0 auto',
          padding: '0 40px 80px',
          textAlign: 'center',
        }}
      >
        <motion.div
          className="glass glow-accent"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ padding: '48px 40px' }}
        >
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>
            Ready to find your first flag?
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 28, fontSize: 14 }}>
            Add your API key, upload a file, and let AI do the heavy lifting.
          </p>
          <button
            className="btn btn-primary"
            style={{ padding: '14px 32px', fontSize: 15 }}
            onClick={() => navigate('/analyze')}
          >
            <Flag size={16} /> Launch FlagFinder AI
          </button>
        </motion.div>
      </section>
    </div>
  );
}
