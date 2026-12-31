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

function isOriginAllowed(origin) {
  if (!origin) return true;
  const cleanOrigin = origin.replace(/\/+$/, '');
  if (allowedOrigins.length === 0) return true;
  if (allowedOrigins.includes(cleanOrigin)) return true;
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleanOrigin);
}

app.use(
  cors({
    origin(origin, callback) {
      if (isOriginAllowed(origin)) return callback(null, true);
      return callback(new Error(`Origin ${origin} not allowed by CORS policy.`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Enforce strict Origin check against cookie-authenticated mutating requests when ALLOWED_ORIGINS is configured
app.use((req, res, next) => {
  if (allowedOrigins.length > 0 && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const reqOrigin = req.headers.origin;
    if (reqOrigin && !isOriginAllowed(reqOrigin)) {
      return res.status(403).json({
        success: false,
        error: 'Cross-site request rejected by CSRF origin policy.',
      });
    }
  }
  next();
});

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
