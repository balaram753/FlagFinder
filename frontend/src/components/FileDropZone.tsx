import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileCode, X, FileText } from 'lucide-react';

interface Props {
  onFile: (file: File) => void;
  onClear: () => void;
  file: File | null;
}

const ACCEPT = '.bin,.elf,.exe,.so,.dll,.hex,.txt,.c,.asm,.s,.json,.xml,.pcap,.py,.js,.ts';

export function FileDropZone({ onFile, onClear, file }: Props) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) onFile(f);
    },
    [onFile]
  );

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) onFile(f);
    },
    [onFile]
  );

  const fmt = (n: number) =>
    n < 1024
      ? `${n} B`
      : n < 1024 * 1024
      ? `${(n / 1024).toFixed(1)} KB`
      : `${(n / 1024 / 1024).toFixed(2)} MB`;

  return (
    <div>
      <AnimatePresence mode="wait">
        {file ? (
          <motion.div
            key="file"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            className="glass"
            style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 8,
                background: 'rgba(0,212,255,0.1)',
                border: '1px solid rgba(0,212,255,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <FileCode size={20} color="var(--accent)" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {file.name}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                {fmt(file.size)} · {file.type || 'application/octet-stream'}
              </div>
            </div>
            <button onClick={onClear} className="btn btn-ghost" style={{ padding: '6px 10px' }}>
              <X size={13} />
            </button>
          </motion.div>
        ) : (
          <motion.label
            key="drop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              padding: '40px 24px',
              borderRadius: 12,
              border: `2px dashed ${dragging ? 'var(--accent)' : 'var(--border)'}`,
              background: dragging ? 'rgba(0,212,255,0.05)' : 'var(--bg-800)',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: dragging ? '0 0 24px var(--accent-glow)' : 'none',
            }}
          >
            <input
              type="file"
              accept={ACCEPT}
              style={{ display: 'none' }}
              onChange={handleInput}
            />
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                background: 'rgba(0,212,255,0.08)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {dragging ? (
                <FileText size={24} color="var(--accent)" />
              ) : (
                <Upload size={24} color="var(--text-muted)" />
              )}
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                {dragging ? 'Drop to analyze' : 'Drop file or click to browse'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                ELF, PE, Hex dump, C, ASM, PCAP, JSON, XML · Max 100 MB
              </div>
            </div>
          </motion.label>
        )}
      </AnimatePresence>
    </div>
  );
}
