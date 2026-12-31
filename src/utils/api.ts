const rawApiBase = (import.meta.env?.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

/**
 * Resolve backend API URLs so local Vite proxy, Vercel same-origin `/api/*`,
 * or an explicit `VITE_API_BASE_URL` target work without hardcoded hosts.
 */
export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return rawApiBase ? `${rawApiBase}${normalized}` : normalized;
}

/**
 * Safely parse JSON responses after verifying content-type and guarding against HTML error/SPA fallbacks.
 */
export async function parseJsonResponse<T = any>(
  response: Response,
  contextLabel = response.url || 'API endpoint'
): Promise<T> {
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const text = await response.text();
  const trimmed = text.trimStart();

  if (contentType.includes('text/html') || trimmed.startsWith('<')) {
    throw new Error(
      `Expected JSON from ${contextLabel} (HTTP ${response.status}), but received HTML. Check Vercel /api routing.`
    );
  }

  if (!trimmed) {
    return {} as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch (err: any) {
    throw new Error(
      `Invalid JSON received from ${contextLabel} (HTTP ${response.status}): ${err?.message || 'parse error'}`
    );
  }
}

/**
 * Execute a fetch against an API route and safely parse the JSON payload.
 */
export async function fetchApiJson<T = any>(
  path: string,
  init?: RequestInit
): Promise<{ response: Response; data: T }> {
  const response = await fetch(apiUrl(path), init);
  const data = await parseJsonResponse<T>(response, path);
  return { response, data };
}
