import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Zap,
  Flag,
  ChevronDown,
  Plus,
  X,
  FileText,
  Upload,
} from 'lucide-react';
import { FileDropZone } from '../components/FileDropZone';
import { StreamingOutput } from '../components/StreamingOutput';
import { FlagChip } from '../components/FlagChip';
import { useKeysStore } from '../store/keysStore';
import { useToast } from '../components/Toast';
import { useNavigate } from 'react-router-dom';

const ANALYSIS_TYPES = [
  { value: 'auto', label: 'Auto-detect', desc: 'Let AI determine the best approach' },
  { value: 'binary', label: 'Binary / ELF / PE', desc: 'Hex dump + string extraction' },
  { value: 'decompiled', label: 'Decompiled Code (C/ASM)', desc: 'Function & string analysis' },
  { value: 'hexdump', label: 'Hex Dump', desc: 'Raw hexadecimal data' },
  { value: 'text', label: 'Text / Script', desc: 'Source code, scripts, configs' },
  { value: 'encoded', label: 'Encoded Data', desc: 'Base64, hex-encoded, obfuscated' },
  { value: 'pcap', label: 'Network Capture (PCAP)', desc: 'Protocol and packet analysis' },
];

const MODEL_SUGGESTIONS: Record<string, string[]> = {
  openai: ['gpt-4o', 'gpt-4-turbo', 'gpt-4'],
  anthropic: ['claude-3-5-sonnet-20241022', 'claude-3-opus-20240229', 'claude-3-haiku-20240307'],
  gemini: ['gemini-1.5-pro', 'gemini-1.5-flash'],
  openrouter: [
    'google/gemini-flash-1.5-8b:free',
    'meta-llama/llama-3.1-8b-instruct:free',
    'mistralai/mistral-7b-instruct:free',
    'google/gemini-2.5-flash',
    'anthropic/claude-3.5-sonnet',
  ],
};

interface DetectedFlag {
  value: string;
  pattern: string;
  confidence: number;
}

export function AnalyzePage() {
  const { keys } = useKeysStore();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [file, setFile] = useState<File | null>(null);
  const [rawContent, setRawContent] = useState('');
  const [activeTab, setActiveTab] = useState<'file' | 'paste'>('file');
  const [analysisType, setAnalysisType] = useState('auto');
  const [selectedKeyId, setSelectedKeyId] = useState(keys[0]?.id || '');
  const [model, setModel] = useState('');
  const [customPattern, setCustomPattern] = useState('');
  const [patterns, setPatterns] = useState<string[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [output, setOutput] = useState('');
  const [preFlags, setPreFlags] = useState<DetectedFlag[]>([]);
  const abortRef = useRef<(() => void) | null>(null);

  const selectedKey = keys.find((k) => k.id === selectedKeyId);

  const addPattern = () => {
    if (customPattern.trim() && !patterns.includes(customPattern.trim())) {
      setPatterns((p) => [...p, customPattern.trim()]);
      setCustomPattern('');
    }
  };

  const startAnalysis = async () => {
    if (!selectedKeyId) {
      toast('error', 'Select an API key first');
      return;
    }
    if (!file && !rawContent.trim()) {
      toast('error', 'Provide a file or paste content to analyze');
      return;
    }

    setOutput('');
    setPreFlags([]);
    setStreaming(true);

    const fd = new FormData();
    fd.append('keyId', selectedKeyId);
    fd.append('model', model);
    fd.append('analysisType', analysisType);
    fd.append('flagPatterns', patterns.join(','));

    if (file) {
      fd.append('file', file);
    } else {
      fd.append('rawContent', rawContent);
    }

    const controller = new AbortController();
    abortRef.current = () => controller.abort();

    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        body: fd,
        signal: controller.signal,
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(err.error || 'Analysis failed');
      }

      const reader = resp.body!.getReader();
      const decoder = new TextDecoder();
      let buf = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });

        const parts = buf.split('\n\n');
        buf = parts.pop() || '';

        for (const part of parts) {
          if (!part.startsWith('data: ')) continue;
          try {
            const json = JSON.parse(part.slice(6));
            if (json.type === 'pre_detected') {
              setPreFlags(json.flags as DetectedFlag[]);
            } else if (json.type === 'token') {
              setOutput((o) => o + json.content);
            } else if (json.type === 'error') {
              toast('error', json.message);
            }
          } catch {}
        }
      }

      toast('success', 'Analysis complete!');
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        toast('error', (err as Error).message || 'Analysis failed');
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  };

  const stop = () => {
    abortRef.current?.();
    setStreaming(false);
  };

  return (
    <div style={{ height: '100vh', overflowY: 'auto', padding: '28px 32px' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>
          <Search size={20} style={{ display: 'inline', marginRight: 10, color: 'var(--accent)' }} />
          Analyze
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
          Upload a file or paste content — AI will hunt for flags and suspicious strings.
        </p>
      </motion.div>

      {keys.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass"
          style={{
            padding: '14px 18px',
            marginBottom: 20,
            borderColor: 'rgba(255,215,0,0.3)',
            background: 'rgba(255,215,0,0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 13, color: 'var(--yellow)' }}>
            ⚡ No API keys — add one to run AI analysis.
          </span>
          <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => navigate('/keys')}>
            Add Key →
          </button>
        </motion.div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '420px 1fr', gap: 20, alignItems: 'start' }}>
        {/* Left: Config Panel */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          {/* Input Source */}
          <div className="glass" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              {(['file', 'paste'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveTab(t)}
                  className={activeTab === t ? 'btn btn-primary' : 'btn btn-ghost'}
                  style={{ fontSize: 12, padding: '6px 14px', flex: 1 }}
                >
                  {t === 'file' ? <><Upload size={12} /> Upload File</> : <><FileText size={12} /> Paste Content</>}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 'file' ? (
                <motion.div key="file" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <FileDropZone file={file} onFile={setFile} onClear={() => setFile(null)} />
                </motion.div>
              ) : (
                <motion.div key="paste" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <textarea
                    className="input mono"
                    placeholder="Paste hex dump, decompiled code, base64, or any text here…"
                    value={rawContent}
                    onChange={(e) => setRawContent(e.target.value)}
                    style={{ minHeight: 160, resize: 'vertical', fontSize: 12, lineHeight: 1.6 }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Analysis Type */}
          <div className="glass" style={{ padding: '18px 20px' }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>
              ANALYSIS TYPE
            </label>
            <div style={{ position: 'relative' }}>
              <select
                className="input"
                value={analysisType}
                onChange={(e) => setAnalysisType(e.target.value)}
                style={{ paddingRight: 32, appearance: 'none', cursor: 'pointer' }}
              >
                {ANALYSIS_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={13}
                color="var(--text-muted)"
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
              />
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
              {ANALYSIS_TYPES.find((t) => t.value === analysisType)?.desc}
            </div>
          </div>

          {/* AI Provider & Model */}
          <div className="glass" style={{ padding: '18px 20px' }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>
              AI PROVIDER & MODEL
            </label>
            {keys.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '12px 0' }}>
                No API keys — <button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => navigate('/keys')}>add one</button>
              </div>
            ) : (
              <>
                <div style={{ position: 'relative', marginBottom: 10 }}>
                  <select
                    className="input"
                    value={selectedKeyId}
                    onChange={(e) => {
                      setSelectedKeyId(e.target.value);
                      setModel('');
                    }}
                    style={{ paddingRight: 32, appearance: 'none', cursor: 'pointer' }}
                  >
                    {keys.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.label} ({k.provider})
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={13} color="var(--text-muted)" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                </div>
                <div style={{ position: 'relative' }}>
                  <select
                    className="input"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    style={{ paddingRight: 32, appearance: 'none', cursor: 'pointer' }}
                  >
                    <option value="">Use key default</option>
                    {(MODEL_SUGGESTIONS[selectedKey?.provider || ''] || []).map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  <ChevronDown size={13} color="var(--text-muted)" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                </div>
              </>
            )}
          </div>

          {/* Custom Flag Patterns */}
          <div className="glass" style={{ padding: '18px 20px' }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>
              CUSTOM FLAG PATTERNS
            </label>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <input
                className="input"
                placeholder="e.g. myctf\{.*?\}"
                value={customPattern}
                onChange={(e) => setCustomPattern(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addPattern()}
                style={{ fontSize: 12, flex: 1 }}
              />
              <button className="btn btn-ghost" onClick={addPattern} style={{ padding: '8px 12px', flexShrink: 0 }}>
                <Plus size={14} />
              </button>
            </div>
            {patterns.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {patterns.map((p) => (
                  <div
                    key={p}
                    className="badge mono"
                    style={{
                      background: 'rgba(189,147,249,0.1)',
                      border: '1px solid rgba(189,147,249,0.3)',
                      color: 'var(--purple)',
                      fontSize: 11,
                      gap: 6,
                    }}
                  >
                    {p}
                    <button onClick={() => setPatterns((ps) => ps.filter((x) => x !== p))} style={{ opacity: 0.6, cursor: 'pointer' }}>
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className={streaming ? 'btn btn-danger' : 'btn btn-primary'}
            style={{ width: '100%', padding: '14px', fontSize: 14, justifyContent: 'center' }}
            onClick={streaming ? stop : startAnalysis}
          >
            {streaming ? (
              <>
                <div className="spinner" style={{ width: 14, height: 14 }} />
                Stop Analysis
              </>
            ) : (
              <>
                <Zap size={15} /> Run AI Analysis
              </>
            )}
          </motion.button>
        </motion.div>

        {/* Right: Results */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          {/* Pre-detected flags */}
          <AnimatePresence>
            {preFlags.length > 0 && (
              <motion.div
                className="glass"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{ padding: '16px 20px' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <Flag size={14} color="var(--green)" />
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--green)' }}>
                    Regex Pre-Scan — {preFlags.length} candidate{preFlags.length !== 1 ? 's' : ''} found
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {preFlags.map((f) => (
                    <FlagChip key={f.value} value={f.value} pattern={f.pattern} confidence={f.confidence} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* AI Output */}
          <div className="glass" style={{ padding: '18px 20px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 700 }}>AI Analysis</span>
                {streaming && (
                  <div
                    className="badge"
                    style={{
                      background: 'rgba(0,255,136,0.1)',
                      border: '1px solid rgba(0,255,136,0.3)',
                      color: 'var(--green)',
                      fontSize: 10,
                    }}
                  >
                    <div className="dot-live" style={{ width: 6, height: 6 }} />
                    Streaming
                  </div>
                )}
              </div>
              {output && (
                <button
                  className="btn btn-ghost"
                  style={{ fontSize: 11, padding: '4px 10px' }}
                  onClick={() => navigator.clipboard.writeText(output)}
                >
                  Copy
                </button>
              )}
            </div>
            <StreamingOutput content={output} streaming={streaming} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
