import React from 'react';

interface ViewportLoadingOverlayProps {
  modelName: string;
  subtitle?: string;
  visible?: boolean;
}

/**
 * Accessible loading spinner & viewport skeleton overlay shown while a 3D GLB model
 * and its WebGL scene finish mounting, preventing a blank black screen.
 */
export const ViewportLoadingOverlay: React.FC<ViewportLoadingOverlayProps> = ({
  modelName,
  subtitle = 'Preparing WebGL scene & anatomical meshes...',
  visible = true,
}) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      data-testid="viewport-loading-overlay"
      className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#030712]/95 backdrop-blur-sm p-6 select-none"
    >
      <div className="w-full max-w-xs rounded-2xl border border-cyan-900/50 bg-[#080f1e]/95 p-5 shadow-2xl flex flex-col items-center gap-4 text-center">
        {/* Specimen skeleton ring + accessible indeterminate spinner */}
        <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-slate-900/80 border border-cyan-500/20">
          <progress
            aria-label={`Loading ${modelName} 3D model`}
            className="biosphere-spinner"
          />
        </div>

        <div className="space-y-1.5 w-full">
          <div className="text-xs font-bold text-slate-100 tracking-tight">
            Loading {modelName} 3D Model
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Minimal skeleton placeholder bars reserving layout height */}
        <div aria-hidden="true" className="w-full space-y-2 pt-1">
          <div className="h-2 w-4/5 mx-auto rounded-full bg-slate-800/90 motion-safe:animate-pulse" />
          <div className="h-2 w-3/5 mx-auto rounded-full bg-slate-800/70 motion-safe:animate-pulse" />
        </div>
      </div>
    </div>
  );
};
