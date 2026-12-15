import React, { useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

export type SimulationAccentColor = 'cyan' | 'rose' | 'amber' | 'purple' | 'emerald';

export interface GlobalSimulationPanelProps {
  title: string;
  icon?: React.ReactNode;
  headerAction?: React.ReactNode;
  minimizedStatus?: React.ReactNode;
  accentColor?: SimulationAccentColor;
  defaultMinimized?: boolean;
  rightPanelOpen?: boolean;
  layout?: 'floating' | 'inline';
  className?: string;
  children: React.ReactNode;
  'data-testid'?: string;
}

const ACCENT_STYLES: Record<
  SimulationAccentColor,
  {
    border: string;
    text: string;
    badgeBg: string;
    glow: string;
  }
> = {
  cyan: {
    border: 'border-cyan-800/50 hover:border-cyan-600/70',
    text: 'text-cyan-300',
    badgeBg: 'bg-cyan-950/80 text-cyan-400 border-cyan-800/60',
    glow: 'shadow-cyan-950/40',
  },
  rose: {
    border: 'border-rose-900/50 hover:border-rose-700/70',
    text: 'text-rose-300',
    badgeBg: 'bg-rose-950/80 text-rose-300 border-rose-800/60',
    glow: 'shadow-rose-950/40',
  },
  amber: {
    border: 'border-amber-900/50 hover:border-amber-700/70',
    text: 'text-amber-300',
    badgeBg: 'bg-amber-950/80 text-amber-300 border-amber-800/60',
    glow: 'shadow-amber-950/40',
  },
  purple: {
    border: 'border-purple-900/50 hover:border-purple-700/70',
    text: 'text-purple-300',
    badgeBg: 'bg-purple-950/80 text-purple-300 border-purple-800/60',
    glow: 'shadow-purple-950/40',
  },
  emerald: {
    border: 'border-emerald-900/50 hover:border-emerald-700/70',
    text: 'text-emerald-300',
    badgeBg: 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60',
    glow: 'shadow-emerald-950/40',
  },
};

/**
 * GlobalSimulationPanel
 * Reusable, compact, responsive simulation container for the entire BioSphere AI 3D Model Library.
 * Automatically positions relative to the 3D viewer container (upper-right corner),
 * provides unified minimize/expand functionality, and prevents obstruction of the central 3D model.
 */
export const GlobalSimulationPanel: React.FC<GlobalSimulationPanelProps> = ({
  title,
  icon,
  headerAction,
  minimizedStatus,
  accentColor = 'cyan',
  defaultMinimized = false,
  rightPanelOpen = true,
  layout = 'floating',
  className = '',
  children,
  'data-testid': testId = 'global-simulation-panel',
}) => {
  const [isMinimized, setIsMinimized] = useState<boolean>(defaultMinimized);
  const styles = ACCENT_STYLES[accentColor] || ACCENT_STYLES.cyan;

  const isInline = layout === 'inline';

  // Responsive position relative to the 3D viewer container:
  // When rightPanelOpen is false, offset slightly down to avoid overlapping the expand-right-panel toggle button.
  const positionClass = rightPanelOpen
    ? 'top-3 right-3 sm:top-4 sm:right-4'
    : 'top-14 right-3 sm:top-16 sm:right-4';

  return (
    <div
      className={`${
        isInline ? 'relative w-full' : `absolute ${positionClass}`
      } z-20 pointer-events-auto select-none transition-all duration-200 ${className}`}
      data-testid={testId}
    >
      {/* ---------------------------------------------------------------------
          MINIMIZED VIEW: Sleek Floating / Inline Header Bar
         --------------------------------------------------------------------- */}
      {isMinimized ? (
        <div
          onClick={() => setIsMinimized(false)}
          className={`cursor-pointer flex items-center justify-between gap-2 bg-[#080d1a]/95 hover:bg-[#0c1428] backdrop-blur-md border ${styles.border} px-3 py-1.5 rounded-xl shadow-lg ${styles.glow} transition-all duration-150 group`}
          title={`Expand ${title}`}
          data-testid="expand-simulation-panel-btn"
        >
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            {icon && (
              <div className="shrink-0 flex items-center justify-center">
                {icon}
              </div>
            )}

            <span
              className={`text-[11px] sm:text-xs font-bold ${styles.text} ${
                isInline ? 'leading-snug' : 'truncate max-w-[130px] sm:max-w-[160px]'
              }`}
              title={title}
            >
              {title}
            </span>

            {minimizedStatus && (
              <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold bg-slate-800/90 text-slate-300 border border-slate-700/60 shrink-0">
                {minimizedStatus}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsMinimized(false);
            }}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors shrink-0 ml-0.5"
            title="Expand simulation panel"
            aria-label={`Expand ${title}`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        /* ---------------------------------------------------------------------
            EXPANDED VIEW: Compact, High-Density Scientific Panel
           --------------------------------------------------------------------- */
        <div
          className={`${
            isInline
              ? 'w-full max-h-[36vh] overflow-y-auto'
              : 'w-[270px] sm:w-[290px] md:w-[310px] max-w-[calc(100vw-1.5rem)]'
          } bg-[#080d1a]/95 backdrop-blur-md border ${styles.border} p-2.5 sm:p-3 rounded-2xl shadow-2xl ${styles.glow} space-y-2 text-slate-100 animate-in fade-in zoom-in-95 duration-150`}
        >
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-800/80">
            <div className="flex items-center gap-1.5 min-w-0">
              {icon && <div className="shrink-0">{icon}</div>}
              <span
                className={`text-xs font-bold ${styles.text} ${isInline ? 'leading-snug' : 'truncate'}`}
                title={title}
              >
                {title}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {headerAction}

              <button
                type="button"
                onClick={() => setIsMinimized(true)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors"
                title="Minimize simulation panel"
                aria-label={`Minimize ${title}`}
                data-testid="minimize-simulation-panel-btn"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="space-y-1.5 text-xs">
            {children}
          </div>
        </div>
      )}
    </div>
  );
};
