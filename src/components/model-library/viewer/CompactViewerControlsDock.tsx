import React, { useState } from 'react';
import { SlidersHorizontal, Split, Eye, Tag, RotateCcw, ChevronRight, ChevronLeft } from 'lucide-react';
import type { BiologicalModelEntry, BiologicalStructure } from '../../../data/biologicalLibrary/biologicalModelTypes';

interface CompactViewerControlsDockProps {
  model: BiologicalModelEntry;
  hierarchyLevel: string;
  heartViewMode?: string;
  neuronViewMode?: string;
  brainViewMode?: string;
  systemOpacity: number;
  onSystemOpacityChange: (opacity: number) => void;
  explodedAmount: number;
  onExplodedAmountChange: (amount: number) => void;
  isolatedStructureId: string | null;
  onToggleIsolate: () => void;
  selectedStructure: BiologicalStructure | null;
  showLabels: boolean;
  onToggleLabels: () => void;
  onResetView: () => void;
  dockMode?: 'floating' | 'bar';
}

/**
 * Compact Viewer Controls Dock
 * Positioned in the bottom-right corner of the 3D viewer, completely out of the central specimen view corridor.
 * Features an expandable/collapsible layout with miniature precision sliders and intuitive toggles.
 */
export const CompactViewerControlsDock: React.FC<CompactViewerControlsDockProps> = ({
  model,
  hierarchyLevel,
  heartViewMode,
  neuronViewMode,
  brainViewMode,
  systemOpacity,
  onSystemOpacityChange,
  explodedAmount,
  onExplodedAmountChange,
  isolatedStructureId,
  onToggleIsolate,
  selectedStructure,
  showLabels,
  onToggleLabels,
  onResetView,
  dockMode = 'floating',
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const supportsExploded =
    model.supportsExplodedView &&
    hierarchyLevel === 'organ' &&
    ((model.id === 'BIO-001' && heartViewMode === 'segmented') ||
      (model.id === 'BIO-002' && neuronViewMode === 'segmented') ||
      model.id === 'BIO-003' ||
      model.id === 'BIO-004' ||
      (model.id === 'BIO-005' && brainViewMode === 'segmented') ||
      model.id === 'BIO-006' ||
      model.id === 'BIO-007' ||
      model.id === 'BIO-008' ||
      model.id === 'BIO-009' ||
      model.id === 'BIO-010');

  if (dockMode === 'bar') {
    if (isCollapsed) {
      return (
        <div
          className="shrink-0 w-full border-t border-cyan-950/60 bg-[#080d1a]/95 backdrop-blur-md px-3 py-1.5 flex items-center justify-between text-xs select-none z-20"
          data-testid="compact-viewer-controls-dock"
        >
          <span className="font-mono uppercase tracking-wider text-[10px] text-cyan-400 font-semibold flex items-center gap-1.5">
            <SlidersHorizontal className="w-3 h-3" />
            Controls ({Math.round(systemOpacity * 100)}% opacity)
          </span>
          <button
            type="button"
            onClick={() => setIsCollapsed(false)}
            className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-cyan-300 transition-colors cursor-pointer"
            title="Expand Viewport Controls"
            data-testid="expand-controls-dock"
          >
            <span>Expand</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      );
    }

    return (
      <div
        className="shrink-0 w-full border-t border-cyan-950/60 bg-[#080d1a]/95 backdrop-blur-md px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs select-none z-20"
        data-testid="compact-viewer-controls-dock"
      >
        {/* Left label + sliders */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono uppercase tracking-wider text-[10px] text-cyan-400 font-semibold flex items-center gap-1 pr-1">
            <SlidersHorizontal className="w-3 h-3" />
            Controls
          </span>

          {model.supportsSystemOpacity && (
            <div className="flex items-center gap-1.5 bg-slate-900/80 px-2 py-1 rounded-lg border border-slate-800/80">
              <span className="text-[10px] text-slate-300 font-medium">Opacity</span>
              <span className="font-mono text-[10px] font-bold text-cyan-400 tabular-nums w-8 text-right">
                {Math.round(systemOpacity * 100)}%
              </span>
              <input
                type="range"
                min="0.05"
                max="1.0"
                step="0.05"
                value={systemOpacity}
                onChange={(e) => onSystemOpacityChange(parseFloat(e.target.value))}
                className="w-16 sm:w-20 h-1 bg-slate-700 rounded appearance-none cursor-pointer accent-cyan-400"
                title={`System Opacity: ${Math.round(systemOpacity * 100)}%`}
                aria-label="System Opacity"
                data-testid="compact-system-opacity-slider"
              />
              <button
                type="button"
                onClick={() => onSystemOpacityChange(1.0)}
                disabled={systemOpacity === 1.0}
                className="p-0.5 text-slate-400 hover:text-cyan-300 disabled:opacity-30 transition-colors"
                title="Reset Opacity to 100%"
                data-testid="reset-opacity-btn"
              >
                <RotateCcw className="w-2.5 h-2.5" />
              </button>
            </div>
          )}

          {supportsExploded && (
            <div className="flex items-center gap-1.5 bg-slate-900/80 px-2 py-1 rounded-lg border border-slate-800/80">
              <Split className="w-3 h-3 text-rose-400 shrink-0" />
              <span className="text-[10px] text-slate-300 font-medium">Explode</span>
              <span className="font-mono text-[10px] font-bold text-rose-400 tabular-nums w-8 text-right">
                {Math.round(explodedAmount * 100)}%
              </span>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={explodedAmount}
                onChange={(e) => onExplodedAmountChange(parseFloat(e.target.value))}
                className="w-16 sm:w-20 h-1 bg-slate-700 rounded appearance-none cursor-pointer accent-rose-500"
                title={`Exploded View: ${Math.round(explodedAmount * 100)}%`}
                aria-label="Exploded View"
                data-testid="compact-exploded-slider"
              />
              <button
                type="button"
                onClick={() => onExplodedAmountChange(0.0)}
                disabled={explodedAmount === 0.0}
                className="p-0.5 text-slate-400 hover:text-rose-300 disabled:opacity-30 transition-colors"
                title="Reset Exploded View to Assembled"
                data-testid="reset-exploded-btn"
              >
                <RotateCcw className="w-2.5 h-2.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right action toggles */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleIsolate}
            disabled={!selectedStructure && !isolatedStructureId}
            className={`py-1 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 border transition-all ${
              isolatedStructureId
                ? 'bg-amber-600 text-white border-amber-400 shadow-sm'
                : 'bg-slate-900/80 hover:bg-slate-800 border-slate-800 text-slate-300 disabled:opacity-30'
            }`}
            title={isolatedStructureId ? 'Show all structures' : 'Isolate selected structure'}
            data-testid="dock-isolate-btn"
          >
            <Eye className="w-3 h-3" />
            <span>{isolatedStructureId ? 'Show All' : 'Isolate'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLabels}
            className={`py-1 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 border transition-all ${
              showLabels
                ? 'bg-cyan-950 text-cyan-200 border-cyan-500/70 shadow-sm'
                : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
            title="Toggle 3D Floating Labels"
            data-testid="dock-labels-btn"
          >
            <Tag className="w-3 h-3" />
            <span>Labels</span>
          </button>

          <button
            type="button"
            onClick={onResetView}
            className="py-1 px-2 rounded-lg text-[11px] bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-1 transition-all"
            title="Reset View (Zoom, Rotation, Opacity, Explode)"
            data-testid="dock-reset-btn"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCollapsed(true)}
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            title="Minimize Controls Bar"
            data-testid="collapse-controls-dock"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Collapsed Minimal State (Takes virtually zero viewport space, pinned to bottom-right)
  if (isCollapsed) {
    return (
      <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 flex items-center gap-1.5 bg-[#0a0f1d]/90 hover:bg-[#0d1527] backdrop-blur-md border border-cyan-800/40 hover:border-cyan-500/60 p-1.5 px-2.5 rounded-xl shadow-xl shadow-cyan-950/40 text-xs transition-all">
        <button
          onClick={() => setIsCollapsed(false)}
          className="flex items-center gap-2 text-cyan-300 hover:text-white"
          title="Expand Viewport Controls"
          data-testid="expand-controls-dock"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-mono text-[11px] font-bold text-cyan-300">
            {Math.round(systemOpacity * 100)}%
          </span>
          <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>
    );
  }

  // Expanded Compact Dock (Tightly grouped, zero central overlap)
  return (
    <div
      className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 flex flex-col gap-1.5 bg-[#080d1a]/92 backdrop-blur-md border border-cyan-900/60 p-2 sm:p-2.5 rounded-xl shadow-2xl shadow-cyan-950/60 text-xs select-none max-w-[280px] sm:max-w-[320px] transition-all"
      data-testid="compact-viewer-controls-dock"
    >
      {/* Top Header: Title + Minimize Toggle */}
      <div className="flex items-center justify-between pb-1 border-b border-slate-800/60 text-[10px] text-slate-400">
        <span className="font-mono uppercase tracking-wider text-cyan-400 font-semibold flex items-center gap-1">
          <SlidersHorizontal className="w-3 h-3" />
          Controls
        </span>
        <button
          onClick={() => setIsCollapsed(true)}
          className="p-0.5 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
          title="Minimize to Compact Badge"
          data-testid="collapse-controls-dock"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 1. COMPACT SYSTEM OPACITY SLIDER */}
      {model.supportsSystemOpacity && (
        <div className="flex items-center justify-between gap-2 bg-slate-900/80 px-2 py-1 rounded-lg border border-slate-800/70">
          <div className="flex items-center gap-1.5 min-w-[70px]">
            <span className="text-[10px] text-slate-300 font-medium">Opacity</span>
            <span className="font-mono text-[10px] font-bold text-cyan-400">
              {Math.round(systemOpacity * 100)}%
            </span>
          </div>

          <input
            type="range"
            min="0.05"
            max="1.0"
            step="0.05"
            value={systemOpacity}
            onChange={(e) => onSystemOpacityChange(parseFloat(e.target.value))}
            className="w-20 sm:w-24 h-1 bg-slate-700 rounded appearance-none cursor-pointer accent-cyan-400"
            title={`System Opacity: ${Math.round(systemOpacity * 100)}%`}
            data-testid="compact-system-opacity-slider"
          />

          <button
            onClick={() => onSystemOpacityChange(1.0)}
            disabled={systemOpacity === 1.0}
            className="p-0.5 text-slate-400 hover:text-cyan-300 disabled:opacity-30 transition-colors"
            title="Reset Opacity to 100%"
            data-testid="reset-opacity-btn"
          >
            <RotateCcw className="w-2.5 h-2.5" />
          </button>
        </div>
      )}

      {/* 2. COMPACT EXPLODED VIEW SLIDER (if applicable) */}
      {supportsExploded && (
        <div className="flex items-center justify-between gap-2 bg-slate-900/80 px-2 py-1 rounded-lg border border-slate-800/70">
          <div className="flex items-center gap-1.5 min-w-[70px]">
            <Split className="w-3 h-3 text-rose-400 shrink-0" />
            <span className="text-[10px] text-slate-300 font-medium">Explode</span>
            <span className="font-mono text-[10px] font-bold text-rose-400">
              {Math.round(explodedAmount * 100)}%
            </span>
          </div>

          <input
            type="range"
            min="0.0"
            max="1.0"
            step="0.05"
            value={explodedAmount}
            onChange={(e) => onExplodedAmountChange(parseFloat(e.target.value))}
            className="w-20 sm:w-24 h-1 bg-slate-700 rounded appearance-none cursor-pointer accent-rose-500"
            title={`Exploded View: ${Math.round(explodedAmount * 100)}%`}
            data-testid="compact-exploded-slider"
          />

          <button
            onClick={() => onExplodedAmountChange(0.0)}
            disabled={explodedAmount === 0.0}
            className="p-0.5 text-slate-400 hover:text-rose-300 disabled:opacity-30 transition-colors"
            title="Reset Exploded View to Assembled"
            data-testid="reset-exploded-btn"
          >
            <RotateCcw className="w-2.5 h-2.5" />
          </button>
        </div>
      )}

      {/* 3. QUICK TOGGLES ROW (Isolate, Labels, Reset All) */}
      <div className="flex items-center gap-1 pt-0.5">
        <button
          onClick={onToggleIsolate}
          disabled={!selectedStructure && !isolatedStructureId}
          className={`flex-1 py-1 px-1.5 rounded-lg text-[10px] font-semibold flex items-center justify-center gap-1 border transition-all ${
            isolatedStructureId
              ? 'bg-amber-600 text-white border-amber-400 shadow-sm'
              : 'bg-slate-900/80 hover:bg-slate-800 border-slate-800 text-slate-300 disabled:opacity-30'
          }`}
          title={isolatedStructureId ? 'Show all structures' : 'Isolate selected structure'}
          data-testid="dock-isolate-btn"
        >
          <Eye className="w-2.5 h-2.5" />
          <span>{isolatedStructureId ? 'Show All' : 'Isolate'}</span>
        </button>

        <button
          onClick={onToggleLabels}
          className={`flex-1 py-1 px-1.5 rounded-lg text-[10px] font-semibold flex items-center justify-center gap-1 border transition-all ${
            showLabels
              ? 'bg-cyan-950 text-cyan-200 border-cyan-500/70 shadow-sm'
              : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200'
          }`}
          title="Toggle 3D Floating Labels"
          data-testid="dock-labels-btn"
        >
          <Tag className="w-2.5 h-2.5" />
          <span>Labels</span>
        </button>

        <button
          onClick={onResetView}
          className="p-1 px-1.5 rounded-lg text-[10px] bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-all"
          title="Reset View (Zoom, Rotation, Opacity, Explode)"
          data-testid="dock-reset-btn"
        >
          <RotateCcw className="w-2.5 h-2.5" />
        </button>
      </div>
    </div>
  );
};
