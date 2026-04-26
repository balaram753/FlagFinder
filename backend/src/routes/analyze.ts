import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { streamAnalysis, type Provider } from '../services/aiProviders.js';
import { detectFlags } from '../services/flagDetector.js';
import { getDecryptedKey } from './keys.js';
import { getDb } from '../db/db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (_req, file, cb) => cb(null, `${uuidv4()}-${file.originalname}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB
});

// POST /api/analyze
router.post('/', upload.single('file'), async (req: Request, res: Response) => {
  const { keyId, model, analysisType = 'auto', flagPatterns, rawContent } = req.body as {
    keyId: string;
    model: string;
    analysisType: string;
    flagPatterns?: string;
    rawContent?: string;
  };

  if (!keyId) {
    res.status(400).json({ error: 'keyId is required' });
    return;
  }

  // Resolve content
  let content = rawContent || '';
  let filename: string | undefined;

  if (req.file) {
    filename = req.file.originalname;
    const buf = fs.readFileSync(req.file.path);

    // For binary files, produce a hex dump + attempt UTF-8 string extraction
    const isText = isTextBuffer(buf);
    if (isText) {
      content = buf.toString('utf-8');
    } else {
      content = hexDump(buf) + '\n\n[Extracted Strings]\n' + extractStrings(buf);
    }

    // Clean up upload
    fs.unlinkSync(req.file.path);
  }

  if (!content.trim()) {
    res.status(400).json({ error: 'No content to analyze' });
    return;
  }

  // Quick pre-AI flag scan
  const preDetected = detectFlags(content);

  // Resolve API key
  const db = getDb();
  const keyRow = db
    .prepare('SELECT provider, model FROM api_keys WHERE id = ?')
    .get(keyId) as { provider: string; model: string } | undefined;

  if (!keyRow) {
    res.status(404).json({ error: 'API key not found' });
    return;
  }

  const apiKey = getDecryptedKey(keyId);
  if (!apiKey) {
    res.status(500).json({ error: 'Failed to decrypt API key' });
    return;
  }

  // Send pre-detected flags as first SSE event
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.write(`data: ${JSON.stringify({ type: 'pre_detected', flags: preDetected })}\n\n`);

  // Stream AI analysis
  const patterns = flagPatterns ? flagPatterns.split(',').map((s) => s.trim()) : [];

  const analysisId = uuidv4();

  // Collect full response for history
  let fullResult = '';
  const originalWrite = res.write.bind(res);
  res.write = (chunk: unknown, ...args: unknown[]) => {
    if (typeof chunk === 'string' && chunk.startsWith('data:')) {
      try {
        const parsed = JSON.parse(chunk.slice(5));
        if (parsed.type === 'token') fullResult += parsed.content;
      } catch { /* ignore */ }
    }
    return (originalWrite as Function)(chunk, ...args);
  };

  await streamAnalysis(
    {
      provider: keyRow.provider as Provider,
      apiKey,
      model: model || keyRow.model,
      analysisType,
      content,
      filename,
      flagPatterns: patterns,
    },
    res
  );

  // Save to history
  try {
    const now = Date.now();
    getDb()
      .prepare(
        'INSERT INTO analyses (id, provider, model, analysis_type, filename, content_preview, result, flags_found, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .run(
        analysisId,
        keyRow.provider,
        model || keyRow.model,
        analysisType,
        filename || null,
        content.slice(0, 500),
        fullResult.slice(0, 50000),
        JSON.stringify(preDetected),
        now
      );
  } catch { /* non-fatal */ }
});

function isTextBuffer(buf: Buffer): boolean {
  const sample = buf.slice(0, 8192);
  let nonPrintable = 0;
  for (const byte of sample) {
    if (byte === 0 || (byte < 8 && byte !== 9 && byte !== 10 && byte !== 13)) nonPrintable++;
  }
  return nonPrintable / sample.length < 0.1;
}

function hexDump(buf: Buffer): string {
  const lines: string[] = [];
  for (let i = 0; i < Math.min(buf.length, 8192); i += 16) {
    const chunk = buf.slice(i, i + 16);
    const hex = Array.from(chunk)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join(' ');
    const ascii = Array.from(chunk)
      .map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.'))
      .join('');
    lines.push(`${i.toString(16).padStart(8, '0')}  ${hex.padEnd(47)}  |${ascii}|`);
  }
  return lines.join('\n');
}

function extractStrings(buf: Buffer, minLen = 4): string {
  const strings: string[] = [];
  let current = '';
  for (const byte of buf) {
    if (byte >= 32 && byte < 127) {
      current += String.fromCharCode(byte);
    } else {
      if (current.length >= minLen) strings.push(current);
      current = '';
    }
  }
  if (current.length >= minLen) strings.push(current);
  return strings.slice(0, 500).join('\n');
}

export default router;
