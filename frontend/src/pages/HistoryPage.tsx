import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Trash2, Flag, ChevronRight, Download, AlertTriangle } from 'lucide-react';
import { fetchHistory, deleteAnalysis, clearHistory, fetchAnalysis } from '../lib/api';
import { Modal } from '../components/Modal';
import { StreamingOutput } from '../components/StreamingOutput';
import { FlagChip } from '../components/FlagChip';
import { useToast } from '../components/Toast';

interface HistoryItem {
  id: string;
  provider: string;
  model: string;
  analysis_type: string;
  filename: string | null;
  content_preview: string;
  flags_found: string;
  created_at: number;
}

const PROVIDER_COLORS: Record<string, string> = {
  openai: '#10a37f',
  anthropic: '#d4a853',
  gemini: '#4285f4',
};

export function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<(HistoryItem & { result?: string }) | null>(null);
  const [clearConfirm, setClearConfirm] = useState(false);
  const { toast } = useToast();

  const load = async (p = 1) => {
    setLoading(true);
    try {
      const data = await fetchHistory(p, 15);
      setItems(data.items || []);
      setTotal(data.total || 0);
      setPage(p);
    } catch {
      toast('error', 'Could not load history — is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(1); }, []);

  const handleDelete = async (id: string) => {
    await deleteAnalysis(id);
    setItems((i) => i.filter((x) => x.id !== id));
    setTotal((t) => t - 1);
    toast('success', 'Analysis deleted');
  };

  const handleClear = async () => {
    await clearHistory();
    setItems([]);
    setTotal(0);
    setClearConfirm(false);
    toast('success', 'History cleared');
  };

  const handleOpen = async (item: HistoryItem) => {
    try {
      const full = await fetchAnalysis(item.id);
      setSelected({ ...item, result: full.result });
    } catch {
      setSelected(item);
    }
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'flagfinder-history.json';
    a.click();
  };

  return (
    <div style={{ height: '100vh', overflowY: 'auto', padding: '28px 32px' }}>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}
      >
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>
            <History size={20} style={{ display: 'inline', marginRight: 10, color: 'var(--accent)' }} />
            History
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            {total} past analys{total === 1 ? 'is' : 'es'} stored locally.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={exportJSON} style={{ fontSize: 12 }}>
            <Download size={13} /> Export JSON
          </button>
          {items.length > 0 && (
            <button className="btn btn-danger" onClick={() => setClearConfirm(true)} style={{ fontSize: 12 }}>
              <Trash2 size={13} /> Clear All
            </button>
          )}
        </div>
      </motion.div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
          <div className="spinner" style={{ width: 28, height: 28 }} />
        </div>
      ) : items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass"
          style={{ padding: '60px 40px', textAlign: 'center' }}
        >
          <History size={40} color="var(--text-muted)" style={{ margin: '0 auto 16px', opacity: 0.3 }} />
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No History Yet</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Completed analyses will appear here automatically.
          </p>
        </motion.div>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <AnimatePresence>
              {items.map((item, i) => {
                let flags: { value: string; pattern: string; confidence: number }[] = [];
                try { flags = JSON.parse(item.flags_found); } catch {}

                return (
                  <motion.div
                    key={item.id}
                    className="glass"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ delay: i * 0.04 }}
                    style={{ padding: '14px 18px', cursor: 'pointer' }}
                    onClick={() => handleOpen(item)}
                    whileHover={{ borderColor: 'var(--accent-dim)' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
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
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 280 }}>
                            {item.filename || `${item.analysis_type} analysis`}
                          </span>
                          <span
                            className="badge"
                            style={{
                              background: `${PROVIDER_COLORS[item.provider]}15`,
                              border: `1px solid ${PROVIDER_COLORS[item.provider]}35`,
                              color: PROVIDER_COLORS[item.provider] || 'var(--text-muted)',
                              fontSize: 10,
                            }}
                          >
                            {item.provider} · {item.model}
                          </span>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                          {new Date(item.created_at).toLocaleString()} · {item.analysis_type}
                        </div>
                        {flags.length > 0 && (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                            {flags.slice(0, 3).map((f) => (
                              <FlagChip key={f.value} value={f.value} pattern={f.pattern} confidence={f.confidence} />
                            ))}
                            {flags.length > 3 && (
                              <span className="badge" style={{ background: 'var(--bg-700)', color: 'var(--text-muted)', fontSize: 10 }}>
                                +{flags.length - 3} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        {flags.length > 0 && (
                          <span
                            className="badge"
                            style={{ background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.25)', color: 'var(--green)', fontSize: 10 }}
                          >
                            <Flag size={9} /> {flags.length}
                          </span>
                        )}
                        <button
                          className="btn btn-danger"
                          style={{ padding: '5px 8px', fontSize: 11 }}
                          onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                        >
                          <Trash2 size={11} />
                        </button>
                        <ChevronRight size={13} color="var(--text-muted)" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Pagination */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 24 }}>
            <button className="btn btn-ghost" style={{ fontSize: 12 }} disabled={page === 1} onClick={() => load(page - 1)}>← Prev</button>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', alignSelf: 'center' }}>Page {page} of {Math.ceil(total / 15)}</span>
            <button className="btn btn-ghost" style={{ fontSize: 12 }} disabled={page >= Math.ceil(total / 15)} onClick={() => load(page + 1)}>Next →</button>
          </div>
        </>
      )}

      {/* Detail Modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.filename || 'Analysis Detail'}
        width="720px"
      >
        {selected && (
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              {(() => {
                let flags: { value: string; pattern: string; confidence: number }[] = [];
                try { flags = JSON.parse(selected.flags_found); } catch {}
                return flags.map((f) => <FlagChip key={f.value} value={f.value} pattern={f.pattern} confidence={f.confidence} />);
              })()}
            </div>
            <StreamingOutput content={selected.result || 'No stored result.'} streaming={false} />
          </div>
        )}
      </Modal>

      {/* Clear Confirm */}
      <Modal open={clearConfirm} onClose={() => setClearConfirm(false)} title="Clear History" width="360px">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, color: 'var(--yellow)' }}>
          <AlertTriangle size={18} />
          <span style={{ fontSize: 13 }}>This will delete all {total} analysis records.</span>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={() => setClearConfirm(false)}>Cancel</button>
          <button className="btn btn-danger" onClick={handleClear}><Trash2 size={12} /> Clear All</button>
        </div>
      </Modal>
    </div>
  );
}
