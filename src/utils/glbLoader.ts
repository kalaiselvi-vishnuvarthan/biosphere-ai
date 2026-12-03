import { use } from 'react';
import { useGLTF } from '@react-three/drei';

const GLTF_BINARY_MAGIC_BYTES = [0x67, 0x6c, 0x54, 0x46] as const; // "glTF"
const glbValidationCache = new Map<string, Promise<void>>();

function decodeHeaderAscii(buffer: ArrayBuffer, maxBytes = 64): string {
  const view = new Uint8Array(buffer, 0, Math.min(buffer.byteLength, maxBytes));
  let out = '';
  for (let i = 0; i < view.length; i++) {
    out += String.fromCharCode(view[i]);
  }
  return out;
}

/**
 * Validate that a fetched ArrayBuffer is an actual binary `.glb` file rather than
 * HTML markup or a Git LFS pointer text file. Logs the exact failed asset URL on error.
 */
export function assertValidGlbBuffer(
  buffer: ArrayBuffer,
  url: string,
  label = '3D GLB model'
): void {
  const view = new Uint8Array(buffer);
  const head = decodeHeaderAscii(buffer).trimStart();

  if (head.startsWith('version https://git-lfs.github.com/spec/v1')) {
    const msg = `Failed to load ${label} at "${url}": server returned a Git LFS pointer file instead of binary GLB data.`;
    console.error(`[GLB Loader] ${msg}`);
    throw new Error(msg);
  }

  if (head.startsWith('<')) {
    const msg = `Failed to load ${label} at "${url}": server returned HTML markup instead of binary GLB data.`;
    console.error(`[GLB Loader] ${msg}`);
    throw new Error(msg);
  }

  const hasValidMagic =
    view.byteLength >= 12 &&
    GLTF_BINARY_MAGIC_BYTES.every((byte, idx) => view[idx] === byte);

  if (!hasValidMagic) {
    const msg = `Failed to load ${label} at "${url}": invalid GLB binary header (${view.byteLength} bytes).`;
    console.error(`[GLB Loader] ${msg}`);
    throw new Error(msg);
  }
}

function withCacheBust(url: string): string {
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}_glb_v=${Date.now()}`;
}

async function fetchAndAssertGlbBuffer(
  url: string,
  label: string,
  cacheMode: RequestCache
): Promise<ArrayBuffer> {
  const response = await fetch(url, { cache: cacheMode });
  if (!response.ok) {
    const msg = `Failed to load ${label} at "${url}": HTTP ${response.status}`;
    console.error(`[GLB Loader] ${msg}`);
    throw new Error(msg);
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('text/html')) {
    const msg = `Failed to load ${label} at "${url}": server returned HTML (${contentType}) instead of binary GLB data.`;
    console.error(`[GLB Loader] ${msg}`);
    throw new Error(msg);
  }

  const buffer = await response.arrayBuffer();
  assertValidGlbBuffer(buffer, url, label);
  return buffer;
}

/**
 * Fetch and validate a full `.glb` binary asset buffer.
 * Uses conditional revalidation first and automatically retries with a cache-busted
 * `no-store` request if an older immutable browser cache entry returns an LFS pointer or HTML.
 */
export async function fetchValidatedGlbBuffer(
  url: string,
  label = '3D GLB model'
): Promise<ArrayBuffer> {
  try {
    return await fetchAndAssertGlbBuffer(url, label, 'no-cache');
  } catch (firstErr) {
    const bustUrl = withCacheBust(url);
    console.warn(`[GLB Loader] Re-fetching ${label} with cache bypass (${bustUrl}) after failure:`, firstErr);
    return await fetchAndAssertGlbBuffer(bustUrl, label, 'no-store');
  }
}

const resolvedGlbUrlCache = new Map<string, string>();

async function validateHeaderRange(url: string, cacheMode: RequestCache): Promise<void> {
  const response = await fetch(url, {
    headers: { Range: 'bytes=0-63' },
    cache: cacheMode,
  });

  if (!response.ok && response.status !== 206) {
    const msg = `Failed to load 3D GLB model at "${url}": HTTP ${response.status}`;
    console.error(`[GLB Loader] ${msg}`);
    throw new Error(msg);
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('text/html')) {
    const msg = `Failed to load 3D GLB model at "${url}": server returned HTML instead of binary GLB data.`;
    console.error(`[GLB Loader] ${msg}`);
    throw new Error(msg);
  }

  const buffer = await response.arrayBuffer();
  assertValidGlbBuffer(buffer, url, '3D GLB model');
}

/**
 * Lightweight cached header validation for `@react-three/drei` `useGLTF` assets.
 * Requests only the leading bytes with conditional revalidation and automatically
 * cache-busts to a fresh URL if an older immutable cache entry fails validation.
 */
export function validateGlbUrlCached(url: string): Promise<string> {
  const existing = glbValidationCache.get(url) as Promise<string> | undefined;
  if (existing) return existing;

  const checkPromise = (async () => {
    try {
      await validateHeaderRange(url, 'no-cache');
      resolvedGlbUrlCache.set(url, url);
      return url;
    } catch (firstErr) {
      const bustUrl = withCacheBust(url);
      console.warn(`[GLB Loader] Retrying header check with cache bypass (${bustUrl}) after failure:`, firstErr);
      await validateHeaderRange(bustUrl, 'no-store');
      resolvedGlbUrlCache.set(url, bustUrl);
      return bustUrl;
    }
  })().catch((err) => {
    glbValidationCache.delete(url);
    resolvedGlbUrlCache.delete(url);
    throw err;
  });

  glbValidationCache.set(url, checkPromise as unknown as Promise<void>);
  return checkPromise;
}

/**
 * Suspense-compatible `useGLTF` wrapper that validates GLB magic bytes and rejects
 * Git LFS pointers or HTML fallback pages with an exact failing file path log.
 */
export function useValidatedGLTF(path: string) {
  const resolvedPath = use(validateGlbUrlCached(path));
  return useGLTF(resolvedPath);
}

export function preloadValidatedGLTF(path: string): void {
  void validateGlbUrlCached(path)
    .then((resolvedPath) => {
      useGLTF.preload(resolvedPath);
    })
    .catch(() => {
      // Exact failing path already logged by validateGlbUrlCached
    });
}
