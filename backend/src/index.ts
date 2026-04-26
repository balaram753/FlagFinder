import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import keysRouter from './routes/keys.js';
import analyzeRouter from './routes/analyze.js';
import historyRouter from './routes/history.js';
import { getDb } from './db/db.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use(
  '/api/analyze',
  rateLimit({ windowMs: 60_000, max: 20, message: { error: 'Too many requests, slow down.' } })
);

// Routes
app.use('/api/keys', keysRouter);
app.use('/api/analyze', analyzeRouter);
app.use('/api/history', historyRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, version: '1.0.0', timestamp: Date.now() });
});

// Error handler
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
);

// Init DB and start
getDb();
app.listen(PORT, () => {
  console.log(`🚩 FlagFinder API running on http://localhost:${PORT}`);
});
