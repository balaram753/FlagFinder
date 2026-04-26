import { Router } from 'express';
import { getDb } from '../db/db.js';
import { encrypt, decrypt } from '../services/crypto.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET /api/keys
router.get('/', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      'SELECT id, provider, label, model, created_at, updated_at FROM api_keys ORDER BY created_at DESC'
    )
    .all();
  res.json(rows);
});

// POST /api/keys
router.post('/', (req, res) => {
  const { provider, label, apiKey, model } = req.body as {
    provider: string;
    label: string;
    apiKey: string;
    model?: string;
  };

  if (!provider || !label || !apiKey) {
    res.status(400).json({ error: 'provider, label, and apiKey are required' });
    return;
  }

  const { ciphertext, iv, tag } = encrypt(apiKey);
  const id = uuidv4();
  const now = Date.now();

  const db = getDb();
  db.prepare(
    'INSERT INTO api_keys (id, provider, label, encrypted_key, iv, tag, model, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, provider, label, ciphertext, iv, tag, model || null, now, now);

  res.status(201).json({ id, provider, label, model, created_at: now, updated_at: now });
});

// PUT /api/keys/:id
router.put('/:id', (req, res) => {
  const { label, apiKey, model } = req.body as {
    label?: string;
    apiKey?: string;
    model?: string;
  };
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM api_keys WHERE id = ?')
    .get(req.params.id) as Record<string, string> | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Key not found' });
    return;
  }

  const now = Date.now();
  let ciphertext = existing.encrypted_key;
  let iv = existing.iv;
  let tag = existing.tag;

  if (apiKey) {
    ({ ciphertext, iv, tag } = encrypt(apiKey));
  }

  db.prepare(
    'UPDATE api_keys SET label = ?, encrypted_key = ?, iv = ?, tag = ?, model = ?, updated_at = ? WHERE id = ?'
  ).run(label ?? existing.label, ciphertext, iv, tag, model ?? existing.model, now, req.params.id);

  res.json({ id: req.params.id, updated_at: now });
});

// DELETE /api/keys/:id
router.delete('/:id', (req, res) => {
  const db = getDb();
  const info = db.prepare('DELETE FROM api_keys WHERE id = ?').run(req.params.id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Key not found' });
    return;
  }
  res.status(204).send();
});

// POST /api/keys/:id/test  — decrypt and ping the provider
router.post('/:id/test', async (req, res) => {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM api_keys WHERE id = ?')
    .get(req.params.id) as Record<string, string> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Key not found' });
    return;
  }

  try {
    const apiKey = decrypt(row.encrypted_key, row.iv, row.tag);
    const provider = row.provider as string;

    if (provider === 'openai') {
      const { default: OpenAI } = await import('openai');
      const client = new OpenAI({ apiKey });
      await client.models.list();
    } else if (provider === 'anthropic') {
      const { default: Anthropic } = await import('@anthropic-ai/sdk');
      const client = new Anthropic({ apiKey });
      await client.messages.create({
        model: row.model || 'claude-3-haiku-20240307',
        max_tokens: 1,
        messages: [{ role: 'user', content: 'ping' }],
      });
    } else if (provider === 'gemini') {
      const { GoogleGenerativeAI } = await import('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: row.model || 'gemini-1.5-flash' });
      await model.generateContent('ping');
    } else if (provider === 'openrouter') {
      const { default: OpenAI } = await import('openai');
      const client = new OpenAI({
        apiKey,
        baseURL: 'https://openrouter.ai/api/v1',
        defaultHeaders: {
          'HTTP-Referer': 'https://flagfinder.ai',
          'X-Title': 'FlagFinder AI',
        },
      });
      await client.models.list();
    }

    res.json({ ok: true, message: 'Connection successful' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Connection failed';
    res.status(400).json({ ok: false, message });
  }
});

// Internal helper — get decrypted key by id
export function getDecryptedKey(id: string): string | null {
  const db = getDb();
  const row = db
    .prepare('SELECT encrypted_key, iv, tag FROM api_keys WHERE id = ?')
    .get(id) as Record<string, string> | undefined;
  if (!row) return null;
  return decrypt(row.encrypted_key, row.iv, row.tag);
}

export default router;
