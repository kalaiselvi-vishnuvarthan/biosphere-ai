import { app } from '../server/app.mjs';

/**
 * Vercel Serverless catch-all entrypoint for `/api/*`.
 * Forwards requests directly into the shared Express application while
 * preserving the `/api` prefix expected by mounted routers.
 */
export default function handler(req, res) {
  const currentUrl = req.url || '/';
  if (!currentUrl.startsWith('/api')) {
    req.url = currentUrl === '/' ? '/api' : `/api${currentUrl.startsWith('/') ? '' : '/'}${currentUrl}`;
  }
  return app(req, res);
}
