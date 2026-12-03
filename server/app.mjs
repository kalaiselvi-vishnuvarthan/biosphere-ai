import dns from 'dns';
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {
  // Ignore on runtimes that disallow modifying DNS result order
}
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { apiRouter } from './apiRouter.mjs';
import { authRouter } from './authRouter.mjs';
import { chatRouter } from './chatRouter.mjs';
import { runAllTursoMigrations, checkAllTursoHealth } from './tursoClient.mjs';

dotenv.config();

let initPromise = null;

/**
 * Idempotent initialization hook for Turso shard migrations across both local Express
 * startup and Vercel serverless cold starts.
 */
export function ensureBackendInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      try {
        await runAllTursoMigrations();
        return true;
      } catch (err) {
        console.warn(`[BioSphere AI Backend] Turso initialization note: ${err.message}`);
        return null;
      }
    })();
  }
  return initPromise;
}

export const app = express();

app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Ensure Turso chat shards are migrated only for endpoints that persist or read chat history
app.use(['/api/chat/conversations', '/api/chat/feedback', '/api/chat/usage'], async (_req, _res, next) => {
  await ensureBackendInitialized();
  next();
});

// Mount routers
app.use('/api/auth', authRouter);
app.use('/api/chat', chatRouter);
app.use('/api', apiRouter);

// Health check endpoints (both root and /api for Vercel serverless parity)
const healthHandler = (_req, res) => {
  res.json({
    status: 'ok',
    service: 'BioSphere AI Backend',
    runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-express',
    timestamp: new Date().toISOString(),
  });
};

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// Ensure unknown /api/* routes always return JSON instead of falling through to HTML
app.use('/api', (_req, res) => {
  res.status(404).json({
    success: false,
    error: 'API endpoint not found.',
  });
});

// Ensure Express middleware/body-parser errors on /api/* return JSON instead of HTML
app.use('/api', (err, _req, res, _next) => {
  const statusCode = Number.isInteger(err?.status)
    ? err.status
    : Number.isInteger(err?.statusCode)
      ? err.statusCode
      : 500;
  res.status(statusCode).json({
    success: false,
    error: err?.message || 'Unexpected API server error.',
  });
});

export default app;
