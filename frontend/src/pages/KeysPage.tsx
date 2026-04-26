import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, Plus, Trash2, Edit2, CheckCircle, XCircle, Loader, Eye, EyeOff } from 'lucide-react';
import { fetchKeys, createKey, deleteKey, testKey } from '../lib/api';
import { useKeysStore, type ApiKey } from '../store/keysStore';
import { useToast } from '../components/Toast';
import { Modal } from '../components/Modal';

const PROVIDERS = [
  { value: 'openai', label: 'OpenAI', color: '#10a37f', models: ['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'] },
  { value: 'anthropic', label: 'Anthropic Claude', color: '#d4a853', models: ['claude-3-5-sonnet-20241022', 'claude-3-opus-20240229', 'claude-3-haiku-20240307'] },
  { value: 'gemini', label: 'Google Gemini', color: '#4285f4', models: ['gemini-1.5-pro', 'gemini-1.5-flash'] },
  { value: 'openrouter', label: 'OpenRouter', color: '#7e22ce', models: ['google/gemini-2.5-flash', 'google/gemini-flash-1.5', 'anthropic/claude-3.5-sonnet', 'openai/gpt-4o'] },
];

type TestStatus = 'idle' | 'testing' | 'ok' | 'fail';

export function KeysPage() {
  const { keys, setKeys, addKey, removeKey } = useKeysStore();
  const { toast } = useToast();

  const [showAdd, setShowAdd] = useState(false);
  const [testStatuses, setTestStatuses] = useState<Record<string, TestStatus>>({});
  const [testMessages, setTestMessages] = useState<Record<string, string>>({});
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});

  // Form state
  const [form, setForm] = useState({ provider: 'openai', label: '', apiKey: '', model: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchKeys()
      .then(setKeys)
      .catch(() => toast('error', 'Could not load API keys — is the backend running?'));
  }, []);

  const handleAdd = async () => {
    if (!form.label.trim() || !form.apiKey.trim()) {
      toast('error', 'Label and API key are required');
      return;
    }
    setSubmitting(true);
    try {
      const newKey = await createKey(form);
      addKey(newKey);
      setShowAdd(false);
      setForm({ provider: 'openai', label: '', apiKey: '', model: '' });
      toast('success', `Key "${newKey.label}" added successfully`);
    } catch (err) {
      toast('error', (err as Error).message || 'Failed to add key');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteKey(deleteId);
      removeKey(deleteId);
      toast('success', 'Key deleted');
    } catch {
      toast('error', 'Failed to delete key');
    } finally {
      setDeleteId(null);
    }
  };

  const handleTest = async (key: ApiKey) => {
    setTestStatuses((s) => ({ ...s, [key.id]: 'testing' }));
    setTestMessages((m) => ({ ...m, [key.id]: '' }));
    try {
      const result = await testKey(key.id);
      setTestStatuses((s) => ({ ...s, [key.id]: result.ok ? 'ok' : 'fail' }));
      setTestMessages((m) => ({ ...m, [key.id]: result.message }));
      if (result.ok) toast('success', `${key.label}: Connection OK`);
      else toast('error', `${key.label}: ${result.message}`);
    } catch {
      setTestStatuses((s) => ({ ...s, [key.id]: 'fail' }));
      setTestMessages((m) => ({ ...m, [key.id]: 'Request failed' }));
      toast('error', 'Test failed — is the backend running?');
    }
  };

  const providerColor = (p: string) =>
    PROVIDERS.find((x) => x.value === p)?.color || 'var(--text-muted)';
  const providerLabel = (p: string) =>
    PROVIDERS.find((x) => x.value === p)?.label || p;

  return (
    <div style={{ height: '100vh', overflowY: 'auto', padding: '28px 32px' }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}
      >
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>
            <Key size={20} style={{ display: 'inline', marginRight: 10, color: 'var(--accent)' }} />
            API Keys
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            Keys are encrypted with AES-256-GCM and never logged or transmitted in plaintext.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={14} /> Add Key
        </button>
      </motion.div>

      {/* Security notice */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass"
        style={{
          padding: '12px 16px',
          marginBottom: 20,
          borderColor: 'rgba(0,212,255,0.2)',
          background: 'rgba(0,212,255,0.03)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontSize: 12,
          color: 'var(--text-secondary)',
        }}
      >
        🔒 Keys are stored encrypted in a local SQLite database. The raw key value is never exposed after storage.
      </motion.div>

      {/* Keys list */}
      {keys.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass"
          style={{ padding: '60px 40px', textAlign: 'center' }}
        >
          <Key size={40} color="var(--text-muted)" style={{ margin: '0 auto 16px', opacity: 0.4 }} />
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No API Keys Yet</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
            Add your OpenAI, Anthropic, or Google Gemini API key to start analyzing files.
          </p>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={14} /> Add Your First Key
          </button>
        </motion.div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <AnimatePresence>
            {keys.map((key, i) => {
              const status = testStatuses[key.id] || 'idle';
              const msg = testMessages[key.id] || '';
              const visible = showKeys[key.id];

              return (
                <motion.div
                  key={key.id}
                  className="glass"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ delay: i * 0.05 }}
                  style={{ padding: '18px 22px' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    {/* Provider indicator */}
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        background: `${providerColor(key.provider)}18`,
                        border: `1px solid ${providerColor(key.provider)}40`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 18,
                        flexShrink: 0,
                      }}
                    >
                      {key.provider === 'openai' ? '🤖' : key.provider === 'anthropic' ? '🧠' : key.provider === 'gemini' ? '✨' : '🌐'}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 14, fontWeight: 700 }}>{key.label}</span>
                        <span
                          className="badge"
                          style={{
                            background: `${providerColor(key.provider)}15`,
                            border: `1px solid ${providerColor(key.provider)}35`,
                            color: providerColor(key.provider),
                            fontSize: 10,
                          }}
                        >
                          {providerLabel(key.provider)}
                        </span>
                        {key.model && (
                          <span
                            className="badge mono"
                            style={{
                              background: 'rgba(189,147,249,0.1)',
                              border: '1px solid rgba(189,147,249,0.3)',
                              color: 'var(--purple)',
                              fontSize: 10,
                            }}
                          >
                            {key.model}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                        Added {new Date(key.created_at).toLocaleDateString()} ·{' '}
                        <span className="mono" style={{ letterSpacing: '0.1em' }}>
                          {visible ? '(key visible in backend only)' : '••••••••••••••••••••••••••'}
                        </span>
                        <button
                          onClick={() => setShowKeys((s) => ({ ...s, [key.id]: !visible }))}
                          style={{ cursor: 'pointer', marginLeft: 6, opacity: 0.5, verticalAlign: 'middle' }}
                        >
                          {visible ? <EyeOff size={11} /> : <Eye size={11} />}
                        </button>
                      </div>
                      {msg && (
                        <div
                          style={{
                            fontSize: 11,
                            marginTop: 4,
                            color: status === 'ok' ? 'var(--green)' : 'var(--red)',
                          }}
                        >
                          {msg}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                      <button
                        className="btn btn-ghost"
                        style={{ fontSize: 11, padding: '6px 12px' }}
                        onClick={() => handleTest(key)}
                        disabled={status === 'testing'}
                      >
                        {status === 'testing' ? (
                          <Loader size={12} style={{ animation: 'spin 0.7s linear infinite' }} />
                        ) : status === 'ok' ? (
                          <CheckCircle size={12} color="var(--green)" />
                        ) : status === 'fail' ? (
                          <XCircle size={12} color="var(--red)" />
                        ) : (
                          <CheckCircle size={12} />
                        )}
                        {status === 'testing' ? 'Testing…' : 'Test'}
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '6px 10px' }}
                        onClick={() => setDeleteId(key.id)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Add Key Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add API Key">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
              PROVIDER
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {PROVIDERS.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setForm((f) => ({ ...f, provider: p.value, model: p.models[0] }))}
                  style={{
                    padding: '10px 8px',
                    borderRadius: 8,
                    border: `1px solid ${form.provider === p.value ? p.color : 'var(--border)'}`,
                    background: form.provider === p.value ? `${p.color}15` : 'var(--bg-800)',
                    color: form.provider === p.value ? p.color : 'var(--text-secondary)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  {p.value === 'openai' ? '🤖 ' : p.value === 'anthropic' ? '🧠 ' : p.value === 'gemini' ? '✨ ' : '🌐 '}
                  {p.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
              LABEL
            </label>
            <input
              className="input"
              placeholder="e.g. My OpenAI Key"
              value={form.label}
              onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
              API KEY
            </label>
            <input
              className="input mono"
              type="password"
              placeholder="sk-... / sk-ant-... / AIza..."
              value={form.apiKey}
              onChange={(e) => setForm((f) => ({ ...f, apiKey: e.target.value }))}
              autoComplete="off"
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
              DEFAULT MODEL
            </label>
            <select
              className="input"
              value={form.model}
              onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
            >
              {(PROVIDERS.find((p) => p.value === form.provider)?.models || []).map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              padding: '10px 14px',
              background: 'var(--bg-800)',
              borderRadius: 8,
              border: '1px solid var(--border)',
            }}
          >
            🔒 Your key is encrypted with AES-256-GCM before storage. It is never logged or sent to any third party.
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleAdd}
              disabled={submitting}
            >
              {submitting ? <Loader size={13} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Plus size={13} />}
              {submitting ? 'Adding…' : 'Add Key'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Key" width="360px">
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
          This will permanently remove the key. You cannot undo this action.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={() => setDeleteId(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDelete}>
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
