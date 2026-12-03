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

/**
 * Lightweight cached header validation for `@react-three/drei` `useGLTF` assets.
 * Requests only the leading bytes when supported so valid binaries aren't downloaded twice.
 */
export function validateGlbUrlCached(url: string): Promise<void> {
  const existing = glbValidationCache.get(url);
  if (existing) return existing;

  const checkPromise = (async () => {
    const response = await fetch(url, {
      headers: { Range: 'bytes=0-63' },
      cache: 'no-store',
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
  })().catch((err) => {
    glbValidationCache.delete(url);
    throw err;
  });

  glbValidationCache.set(url, checkPromise);
  return checkPromise;
}

/**
 * Suspense-compatible `useGLTF` wrapper that validates GLB magic bytes and rejects
 * Git LFS pointers or HTML fallback pages with an exact failing file path log.
 */
export function useValidatedGLTF(path: string) {
  use(validateGlbUrlCached(path));
  return useGLTF(path);
}

export function preloadValidatedGLTF(path: string): void {
  void validateGlbUrlCached(path)
    .then(() => {
      useGLTF.preload(path);
    })
    .catch(() => {
      // Exact failing path already logged by validateGlbUrlCached
    });
}
