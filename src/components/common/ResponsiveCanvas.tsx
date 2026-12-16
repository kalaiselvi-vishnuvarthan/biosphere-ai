import React, { useEffect, useRef, useState } from 'react';
import { Canvas, type CanvasProps, type RootState } from '@react-three/fiber';
import { RotateCcw } from 'lucide-react';
import { attachWebglContextListeners, getCanvasDpr } from '../../utils/mobileWebgl';

/**
 * Drop-in wrapper around @react-three/fiber's <Canvas> that adds:
 * - Mobile-safe DPR capping ([1, 1.5] below 768px, [1, 2] on desktop)
 * - touch-action: none so mobile touch orbiting/pinch-zooming never scrolls the page
 * - Graceful WebGL context-loss / restoration handling
 */
export const ResponsiveCanvas: React.FC<CanvasProps> = ({
  dpr,
  style,
  className,
  onCreated,
  children,
  ...rest
}) => {
  const [contextLost, setContextLost] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  const handleCreated = (state: RootState) => {
    cleanupRef.current?.();
    const domElement = state.gl.domElement;
    domElement.style.touchAction = 'none';
    cleanupRef.current = attachWebglContextListeners(
      domElement,
      state.gl,
      () => setContextLost(true),
      () => setContextLost(false)
    );
    onCreated?.(state);
  };

  return (
    <div className="relative w-full h-full touch-none">
      <Canvas
        {...rest}
        className={className ? `touch-none ${className}` : 'touch-none'}
        dpr={dpr ?? getCanvasDpr()}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          touchAction: 'none',
          ...style,
        }}
        onCreated={handleCreated}
      >
        {children}
      </Canvas>

      {contextLost && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#070B14]/90 backdrop-blur-sm p-4 text-center"
        >
          <div className="max-w-xs rounded-2xl border border-amber-500/30 bg-[#0A1220] p-4 shadow-2xl space-y-2.5">
            <p className="text-xs font-semibold text-amber-200">
              3D Graphics Context Paused
            </p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Your device temporarily paused WebGL rendering to conserve graphics memory.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#20D5C2] px-3 py-1.5 text-xs font-semibold text-[#070B14] hover:bg-[#1bbba9] transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reload 3D View
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
