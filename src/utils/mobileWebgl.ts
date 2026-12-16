import type { WebGLRenderer } from 'three';

/**
 * Shared mobile viewport and WebGL resilience helpers.
 * Keeps desktop rendering crisp (DPR up to 2) while preventing mobile GPUs
 * from stalling on oversized framebuffers or unrecovered WebGL context losses.
 */
export function isMobileViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 768;
}

export function isCompactViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 1024;
}

export function getSafeDevicePixelRatio(maxDesktop = 2, maxMobile = 1.5): number {
  if (typeof window === 'undefined') return 1;
  return Math.min(window.devicePixelRatio || 1, isMobileViewport() ? maxMobile : maxDesktop);
}

export function getCanvasDpr(): [number, number] {
  return [1, isMobileViewport() ? 1.5 : 2];
}

export interface WebglContextListenersCleanup {
  (): void;
}

/**
 * Attaches webglcontextlost and webglcontextrestored handlers to a WebGL canvas.
 * Calling preventDefault() on webglcontextlost allows the browser to restore the context.
 */
export function attachWebglContextListeners(
  canvas: HTMLCanvasElement,
  renderer?: WebGLRenderer | null,
  onLost?: () => void,
  onRestored?: () => void
): WebglContextListenersCleanup {
  const handleLost = (event: Event) => {
    event.preventDefault();
    onLost?.();
  };

  const handleRestored = () => {
    if (renderer) {
      renderer.setPixelRatio(getSafeDevicePixelRatio());
    }
    onRestored?.();
  };

  canvas.addEventListener('webglcontextlost', handleLost, false);
  canvas.addEventListener('webglcontextrestored', handleRestored, false);

  return () => {
    canvas.removeEventListener('webglcontextlost', handleLost, false);
    canvas.removeEventListener('webglcontextrestored', handleRestored, false);
  };
}
