import { Copy, CheckCircle } from 'lucide-react';
import { useState } from 'react';

interface Props {
  value: string;
  pattern: string;
  confidence: number;
}

export function FlagChip({ value, pattern, confidence }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const pct = Math.round(confidence * 100);
  const color =
    pct >= 90
      ? 'var(--green)'
      : pct >= 70
      ? 'var(--accent)'
      : pct >= 50
      ? 'var(--yellow)'
      : 'var(--text-muted)';

  return (
    <div
      className="flag-chip"
      onClick={copy}
      title={`Pattern: ${pattern} · Confidence: ${pct}%`}
      style={{ borderColor: `${color}44`, color }}
    >
      <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'inherit' }}>
        {pct}%
      </span>
      <span
        style={{
          maxWidth: 320,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {value}
      </span>
      {copied ? <CheckCircle size={12} /> : <Copy size={12} />}
    </div>
  );
}
