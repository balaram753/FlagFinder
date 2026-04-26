// Pre-AI flag detection: regex patterns + entropy scoring
export interface DetectedFlag {
  value: string;
  pattern: string;
  index: number;
  confidence: number;
}

const FLAG_PATTERNS: { name: string; regex: RegExp; confidence: number }[] = [
  { name: 'Generic flag{}', regex: /flag\{[^}]{1,256}\}/gi, confidence: 0.98 },
  { name: 'FLAG{}', regex: /FLAG\{[^}]{1,256}\}/g, confidence: 0.98 },
  { name: 'CTF{}', regex: /CTF\{[^}]{1,256}\}/gi, confidence: 0.97 },
  { name: 'picoCTF{}', regex: /picoCTF\{[^}]{1,256}\}/gi, confidence: 0.99 },
  { name: 'HTB{}', regex: /HTB\{[^}]{1,256}\}/gi, confidence: 0.97 },
  { name: 'DUCTF{}', regex: /DUCTF\{[^}]{1,256}\}/gi, confidence: 0.97 },
  { name: 'TUCTF{}', regex: /TUCTF\{[^}]{1,256}\}/gi, confidence: 0.97 },
  { name: 'THM{}', regex: /THM\{[^}]{1,256}\}/gi, confidence: 0.97 },
  { name: 'RCTF{}', regex: /RCTF\{[^}]{1,256}\}/gi, confidence: 0.96 },
  { name: 'SECCON{}', regex: /SECCON\{[^}]{1,256}\}/gi, confidence: 0.96 },
  { name: 'MD5 hash', regex: /\b[0-9a-f]{32}\b/gi, confidence: 0.6 },
  { name: 'SHA1 hash', regex: /\b[0-9a-f]{40}\b/gi, confidence: 0.55 },
  { name: 'SHA256 hash', regex: /\b[0-9a-f]{64}\b/gi, confidence: 0.55 },
  { name: 'Base64 blob', regex: /[A-Za-z0-9+/]{32,}={0,2}/g, confidence: 0.4 },
];

function shannonEntropy(str: string): number {
  const freq: Record<string, number> = {};
  for (const ch of str) freq[ch] = (freq[ch] || 0) + 1;
  const len = str.length;
  return -Object.values(freq).reduce((sum, c) => {
    const p = c / len;
    return sum + p * Math.log2(p);
  }, 0);
}

export function detectFlags(content: string): DetectedFlag[] {
  const found: DetectedFlag[] = [];
  const seen = new Set<string>();

  for (const { name, regex, confidence } of FLAG_PATTERNS) {
    regex.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(content)) !== null) {
      const value = match[0];
      if (seen.has(value)) continue;
      seen.add(value);

      // Boost confidence slightly for high-entropy values (likely real flags)
      const entropy = shannonEntropy(value);
      const boosted = Math.min(0.99, confidence + (entropy > 3.5 ? 0.02 : 0));

      found.push({ value, pattern: name, index: match.index, confidence: boosted });
    }
  }

  return found.sort((a, b) => b.confidence - a.confidence);
}
