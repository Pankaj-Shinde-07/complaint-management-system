/**
 * College Complaint Management System — Production-Ready Express Server
 *
 * Features:
 *   • helmet    — sets secure HTTP headers
 *   • compression — gzip response bodies
 *   • Global error handler — server never crashes on route errors
 *   • Static serving — serves React dist/ in production mode
 */

const path        = require('path');
const express     = require('express');
const cors        = require('cors');
const helmet      = require('helmet');
const compression = require('compression');

const complaintsRouter = require('./src/routes/complaints');
const statsRouter      = require('./src/routes/stats');

const app  = express();
const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === 'production';

// ─── Security & Compression ───────────────────────────────────────────────────
app.use(helmet({
  // Relax CSP for local dev; tighten for prod via env
  contentSecurityPolicy: isProd ? undefined : false,
}));
app.use(compression());

// ─── CORS ─────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: isProd
    ? (process.env.FRONTEND_URL || '*')
    : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
  methods:        ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── Body Parsers ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Request Logger (dev only) ────────────────────────────────────────────────
if (!isProd) {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });
}

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/complaints', complaintsRouter);
app.use('/api/stats',      statsRouter);

app.get('/api/health', (_req, res) => {
  res.json({
    success:   true,
    message:   'CCMS API is running.',
    env:       process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

// ─── Serve React Frontend (production) ────────────────────────────────────────
if (isProd) {
  const distPath = path.join(__dirname, '../frontend/dist');
  app.use(express.static(distPath));
  // SPA fallback — use() is Express 5 safe (no path-to-regexp issues)
  app.use((_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// ─── 404 (API-only in dev) ────────────────────────────────────────────────────
if (!isProd) {
  app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'Endpoint not found.' });
  });
}

// ─── Global Error Handler (prevents server crash) ─────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (!isProd) console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: isProd ? 'Internal server error.' : err.message,
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🎓 CCMS ${isProd ? 'PRODUCTION' : 'DEV'} server → http://localhost:${PORT}`);
  if (isProd) console.log('   Serving React frontend from ../frontend/dist');
  console.log(`   API:  http://localhost:${PORT}/api/health\n`);
});

module.exports = app;
