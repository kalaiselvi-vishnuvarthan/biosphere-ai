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
import { runAllTursoMigrations } from './tursoClient.mjs';
import { cleanEnvValue, isProductionRuntime, loadLocalEnv } from './envConfig.mjs';

loadLocalEnv();
dotenv.config();

let initPromise = null;

/**
 * Idempotent initialization hook for Turso shard migrations across both local Express
 * startup and serverless cold starts.
 */
export function ensureBackendInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      try {
        if ((cleanEnvValue(process.env.STORAGE_BACKEND) || '').toLowerCase() === 'dynamodb') {
          return true;
        }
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
app.set('trust proxy', 1);

const allowedOrigins = cleanEnvValue(process.env.ALLOWED_ORIGINS)
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.length > 0) {
        if (allowedOrigins.includes(cleanOrigin)) return callback(null, true);
        if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleanOrigin)) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} not allowed by CORS policy.`));
      }
      // Allow same-origin / dynamic preview URLs when explicit allowlist is unset
      return callback(null, true);
    },
    credentials: true,
  })
);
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

// Health check endpoints (both root and /api for Vercel serverless & Render parity)
const healthHandler = (_req, res) => {
  res.json({
    status: 'ok',
    service: 'BioSphere AI Backend',
    runtime: process.env.VERCEL
      ? 'vercel-serverless'
      : process.env.RENDER
        ? 'render-web-service'
        : 'node-express',
    environment: isProductionRuntime() ? 'production' : 'development',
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
