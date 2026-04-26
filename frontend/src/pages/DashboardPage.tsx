import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Key,
  Flag,
  Clock,
  TrendingUp,
  ChevronRight,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import { fetchHistory, checkHealth } from '../lib/api';
import { useKeysStore } from '../store/keysStore';

interface HistoryItem {
  id: string;
  provider: string;
  model: string;
  analysis_type: string;
  filename: string | null;
  flags_found: string;
  created_at: number;
}

const PROVIDER_COLORS: Record<string, string> = {
  openai: '#10a37f',
  anthropic: '#d4a853',
  gemini: '#4285f4',
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { keys } = useKeysStore();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);
  const [totalFlags, setTotalFlags] = useState(0);

  useEffect(() => {
    checkHealth()
      .then(() => setServerOnline(true))
      .catch(() => setServerOnline(false));

    fetchHistory(1, 5)
      .then((data) => {
        setHistory(data.items || []);
        const total = (data.items || []).reduce((sum: number, item: HistoryItem) => {
          try {
            return sum + (JSON.parse(item.flags_found) as unknown[]).length;
          } catch {
            return sum;
          }
        }, 0);
        setTotalFlags(total);
      })
      .catch(() => {});
  }, []);

  const stats = [
    {
      label: 'Analyses Run',
      value: history.length > 0 ? `${history.length}+` : '0',
      icon: Search,
      color: 'var(--accent)',
    },
    {
      label: 'API Keys',
      value: keys.length,
      icon: Key,
      color: 'var(--purple)',
    },
    {
      label: 'Flags Found',
      value: totalFlags,
      icon: Flag,
      color: 'var(--green)',
    },
    {
      label: 'Avg. Analysis',
      value: '<3s',
      icon: TrendingUp,
      color: 'var(--yellow)',
    },
  ];

  const quickActions = [
    { label: 'Analyze File', desc: 'Upload binary or code', icon: Search, to: '/analyze', primary: true },
    { label: 'Manage Keys', desc: 'Add or update API keys', icon: Key, to: '/keys', primary: false },
    { label: 'View History', desc: 'Past analyses', icon: Clock, to: '/history', primary: false },
  ];

  return (
    <div style={{ height: '100vh', overflowY: 'auto', padding: '32px 36px' }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: 32 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: 'var(--text-primary)',
              }}
            >
              Dashboard
            </h1>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
              Welcome back — let's find some flags.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: serverOnline === null ? 'var(--text-muted)' : serverOnline ? 'var(--green)' : 'var(--red)',
                boxShadow: serverOnline ? '0 0 8px rgba(0,255,136,0.5)' : 'none',
              }}
            />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {serverOnline === null ? 'Connecting…' : serverOnline ? 'API Online' : 'API Offline'}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Server offline warning */}
      {serverOnline === false && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass"
          style={{
            padding: '12px 16px',
            marginBottom: 20,
            borderColor: 'rgba(255,64,96,0.3)',
            background: 'rgba(255,64,96,0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 13,
            color: 'var(--red)',
          }}
        >
          <AlertTriangle size={15} />
          Backend API is not reachable. Run{' '}
          <code
            style={{
              background: 'rgba(255,64,96,0.1)',
              padding: '1px 6px',
              borderRadius: 4,
              fontFamily: 'JetBrains Mono',
              fontSize: 11,
            }}
          >
            npm run dev
          </code>{' '}
          in the <strong>/backend</strong> directory.
        </motion.div>
      )}

      {/* No keys warning */}
      {keys.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass"
          style={{
            padding: '12px 16px',
            marginBottom: 20,
            borderColor: 'rgba(255,215,0,0.3)',
            background: 'rgba(255,215,0,0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 13,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--yellow)' }}>
            <Key size={15} />
            No API keys configured. Add a key to start analyzing.
          </div>
          <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => navigate('/keys')}>
            Add Key <ChevronRight size={12} />
          </button>
        </motion.div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        {stats.map(({ label, value, icon: Icon, color }, i) => (
          <motion.div
            key={label}
            className="glass"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            whileHover={{ y: -3 }}
            style={{ padding: '20px 24px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)' }}>
                  {value}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{label}</div>
              </div>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: `${color}18`,
                  border: `1px solid ${color}30`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={17} color={color} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Two column */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
        {/* Recent Activity */}
        <motion.div
          className="glass"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{ padding: '20px 24px' }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <h2 style={{ fontSize: 14, fontWeight: 700 }}>Recent Analyses</h2>
            <button
              className="btn btn-ghost"
              style={{ fontSize: 11, padding: '4px 10px' }}
              onClick={() => navigate('/history')}
            >
              View All <ChevronRight size={11} />
            </button>
          </div>
          {history.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '40px 0',
                color: 'var(--text-muted)',
                fontSize: 13,
              }}
            >
              <Search size={32} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
              No analyses yet. Upload a file to get started.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {history.map((item) => {
                let flagCount = 0;
                try {
                  flagCount = (JSON.parse(item.flags_found) as unknown[]).length;
                } catch {}
                return (
                  <div
                    key={item.id}
                    className="glass"
                    style={{
                      padding: '12px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      cursor: 'pointer',
                    }}
                    onClick={() => navigate('/history')}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: PROVIDER_COLORS[item.provider] || 'var(--text-muted)',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.filename || `${item.analysis_type} analysis`}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                        {item.provider} · {item.model} ·{' '}
                        {new Date(item.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    {flagCount > 0 && (
                      <div
                        className="badge"
                        style={{
                          background: 'rgba(0,255,136,0.1)',
                          border: '1px solid rgba(0,255,136,0.25)',
                          color: 'var(--green)',
                          flexShrink: 0,
                        }}
                      >
                        <Flag size={9} /> {flagCount}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          className="glass"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          style={{ padding: '20px 24px' }}
        >
          <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {quickActions.map(({ label, desc, icon: Icon, to, primary }) => (
              <motion.button
                key={to}
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(to)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '14px 16px',
                  borderRadius: 10,
                  background: primary ? 'rgba(0,212,255,0.07)' : 'var(--bg-800)',
                  border: `1px solid ${primary ? 'rgba(0,212,255,0.2)' : 'var(--border)'}`,
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: primary ? 'rgba(0,212,255,0.12)' : 'var(--bg-700)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={16} color={primary ? 'var(--accent)' : 'var(--text-secondary)'} />
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: primary ? 'var(--accent)' : 'var(--text-primary)',
                    }}
                  >
                    {label}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{desc}</div>
                </div>
                <ChevronRight size={13} color="var(--text-muted)" />
              </motion.button>
            ))}
          </div>

          {/* Start prompt if no keys */}
          {keys.length === 0 && (
            <motion.div
              className="glass"
              style={{
                marginTop: 16,
                padding: '14px 16px',
                borderColor: 'rgba(0,212,255,0.2)',
                background: 'rgba(0,212,255,0.04)',
                textAlign: 'center',
              }}
              whileHover={{ y: -2 }}
            >
              <Zap size={18} color="var(--accent)" style={{ margin: '0 auto 8px' }} />
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Get Started</div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12 }}>
                Add your OpenAI, Claude, or Gemini key to start finding flags.
              </p>
              <button
                className="btn btn-primary"
                style={{ fontSize: 12, padding: '8px 16px', width: '100%' }}
                onClick={() => navigate('/keys')}
              >
                <Key size={12} /> Add First Key
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
