import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';

interface Props {
  content: string;
  streaming: boolean;
}

export function StreamingOutput({ content, streaming }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [content]);

  return (
    <div
      className="mono scanlines relative"
      style={{
        background: 'var(--bg-900)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        padding: '20px 24px',
        minHeight: 200,
        maxHeight: 520,
        overflowY: 'auto',
        fontSize: 13,
        lineHeight: 1.7,
        color: 'var(--text-primary)',
        position: 'relative',
      }}
    >
      {content ? (
        <div className="prose-dark" style={{ fontFamily: 'inherit' }}>
          <ReactMarkdown
            components={{
              h2: ({ children }) => (
                <h2
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: 'var(--accent)',
                    marginTop: 20,
                    marginBottom: 8,
                    borderBottom: '1px solid var(--border)',
                    paddingBottom: 6,
                  }}
                >
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--green)', marginTop: 14, marginBottom: 6 }}>
                  {children}
                </h3>
              ),
              strong: ({ children }) => (
                <strong style={{ color: 'var(--accent)', fontWeight: 700 }}>{children}</strong>
              ),
              code: ({ children }) => (
                <code
                  style={{
                    background: 'rgba(0,212,255,0.08)',
                    border: '1px solid rgba(0,212,255,0.15)',
                    borderRadius: 4,
                    padding: '1px 6px',
                    fontSize: 12,
                    color: 'var(--green)',
                  }}
                >
                  {children}
                </code>
              ),
              pre: ({ children }) => (
                <pre
                  style={{
                    background: 'var(--bg-800)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    overflowX: 'auto',
                    fontSize: 11,
                    lineHeight: 1.6,
                    marginTop: 8,
                    marginBottom: 8,
                  }}
                >
                  {children}
                </pre>
              ),
              li: ({ children }) => (
                <li style={{ color: 'var(--text-secondary)', marginLeft: 16, marginBottom: 4 }}>
                  {children}
                </li>
              ),
              p: ({ children }) => (
                <p style={{ color: 'var(--text-secondary)', marginBottom: 10 }}>{children}</p>
              ),
            }}
          >
            {content}
          </ReactMarkdown>
          {streaming && <span className="cursor" />}
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: 160,
            color: 'var(--text-muted)',
            fontSize: 12,
          }}
        >
          {streaming ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="spinner" />
              Analyzing content…
            </div>
          ) : (
            'AI analysis output will appear here'
          )}
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
