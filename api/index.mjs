import { app } from '../server/app.mjs';

/**
 * Vercel Serverless Express catch-all entrypoint for `/api` and `/api/*`.
 * Reconstructs the original `/api/...` path whether Vercel invokes it directly
 * or rewrites `/api/(.*)` -> `/api/index.mjs?__path=$1`.
 */
export default function handler(req, res) {
  const originalUrl = req.headers['x-vercel-original-url'];
  const rawUrl =
    typeof originalUrl === 'string' && originalUrl.startsWith('/api')
      ? originalUrl
      : (req.url || '/');

  const parsed = new URL(rawUrl, 'http://localhost');
  const rewrittenPath = parsed.searchParams.get('__path');

  if (rewrittenPath !== null) {
    parsed.searchParams.delete('__path');
    const qs = parsed.searchParams.toString();
    const cleanedPath = rewrittenPath.replace(/^\/+/, '');
    req.url = cleanedPath
      ? `/api/${cleanedPath}${qs ? `?${qs}` : ''}`
      : `/api${qs ? `?${qs}` : ''}`;
  } else if (!parsed.pathname.startsWith('/api')) {
    req.url =
      parsed.pathname === '/'
        ? `/api${parsed.search}`
        : `/api${parsed.pathname}${parsed.search}`;
  } else if (parsed.pathname === '/api/index.mjs' || parsed.pathname === '/api/index') {
    req.url = `/api${parsed.search}`;
  } else {
    req.url = `${parsed.pathname}${parsed.search}`;
  }

  return app(req, res);
}
