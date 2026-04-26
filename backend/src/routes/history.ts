import { Router } from 'express';
import { getDb } from '../db/db.js';

const router = Router();

// GET /api/history
router.get('/', (req, res) => {
  const page = parseInt((req.query.page as string) || '1', 10);
  const limit = parseInt((req.query.limit as string) || '20', 10);
  const offset = (page - 1) * limit;

  const db = getDb();
  const total = (
    db.prepare('SELECT COUNT(*) as count FROM analyses').get() as { count: number }
  ).count;
  const rows = db
    .prepare(
      'SELECT id, provider, model, analysis_type, filename, content_preview, flags_found, created_at FROM analyses ORDER BY created_at DESC LIMIT ? OFFSET ?'
    )
    .all(limit, offset);

  res.json({ total, page, limit, items: rows });
});

// GET /api/history/:id
router.get('/:id', (req, res) => {
  const db = getDb();
  const row = db.prepare('SELECT * FROM analyses WHERE id = ?').get(req.params.id);
  if (!row) {
    res.status(404).json({ error: 'Analysis not found' });
    return;
  }
  res.json(row);
});

// DELETE /api/history/:id
router.delete('/:id', (req, res) => {
  const db = getDb();
  const info = db.prepare('DELETE FROM analyses WHERE id = ?').run(req.params.id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Analysis not found' });
    return;
  }
  res.status(204).send();
});

// DELETE /api/history  — clear all
router.delete('/', (_req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM analyses').run();
  res.status(204).send();
});

export default router;
