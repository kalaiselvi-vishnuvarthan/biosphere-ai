import React, { useState } from 'react';
import type { AtlasData, Part, SceneState } from '../../types/anatomy';
import type { VisualisationPanelConfig, BiologicalLevel } from '../../services/visualisationCoordinator';
import { Anatomy3DCanvas } from './Anatomy3DCanvas';
import { ScientificDiagramPanel } from './ScientificDiagramPanel';
import { MICROSCOPIC_DATA } from './MicroscopicAnatomyModal';
import {
  Maximize2,
  Minimize2,
  Box,
  Layers,
  Dna,
  ExternalLink,
  Activity
} from 'lucide-react';

interface AdaptiveVisualisationContainerProps {
  panels: VisualisationPanelConfig[];
  sceneState: SceneState;
  onSelectPart: (part: Part | null) => void;
  onAtlasLoaded?: (atlas: AtlasData) => void;
  selectedPart: Part | null;
  onOpenMicroscopicModal?: (specimenId?: string) => void;
}

export const AdaptiveVisualisationContainer: React.FC<AdaptiveVisualisationContainerProps> = ({
  panels,
  sceneState,
  onSelectPart,
  onAtlasLoaded,
  selectedPart,
  onOpenMicroscopicModal
}) => {
  // Allow user to maximize/enlarge any panel to 100% and toggle back to multi-grid
  const [maximizedPanelId, setMaximizedPanelId] = useState<string | null>(null);

  const panelCount = panels.length;

  // Level Badge Helper
  const getLevelBadge = (level: BiologicalLevel) => {
    switch (level) {
      case 1:
        return {
          label: 'Level 1: Whole-Body',
          color: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40',
          icon: Box
        };
      case 2:
        return {
          label: 'Level 2: Organ-System',
          color: 'bg-cyan-950/70 text-cyan-300 border-cyan-500/40',
          icon: Layers
        };
      case 3:
        return {
          label: 'Level 3: Individual Organ',
          color: 'bg-amber-950/70 text-amber-300 border-amber-500/40',
          icon: Activity
        };
      case 4:
      default:
        return {
          label: 'Level 4: Molecular / Cellular',
          color: 'bg-purple-950/70 text-purple-300 border-purple-500/40',
          icon: Dna
        };
    }
  };

  // Render content of an individual panel
  const renderPanelContent = (panel: VisualisationPanelConfig, isPrimary: boolean) => {
    if (panel.type === '3d-canvas') {
      return (
        <div className="w-full h-full relative">
          <Anatomy3DCanvas
            sceneState={sceneState}
            onSelectPart={onSelectPart}
            onAtlasLoaded={onAtlasLoaded}
          />
          {selectedPart && isPrimary && (
            <div className="absolute top-3 left-3 z-10 pointer-events-none">
              <span className="px-2.5 py-1 bg-slate-950/80 backdrop-blur-md rounded-md text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold shadow-lg">
                Selected: {selectedPart.name}
              </span>
            </div>
          )}
        </div>
      );
    }

    if (panel.type === 'diagram') {
      return (
        <ScientificDiagramPanel
          diagramId={panel.diagramId || 'insulin_glut4_pathway'}
          title={panel.title}
        />
      );
    }

    if (panel.type === 'histology') {
      const specimen = MICROSCOPIC_DATA.find(s => s.id === panel.specimenId) || MICROSCOPIC_DATA[0];
      return (
        <div className="w-full h-full bg-[#0a0f1e] p-3 text-slate-200 overflow-y-auto flex flex-col">
          <div className="flex items-center justify-between border-b border-cyan-900/40 pb-2 mb-2">
            <div>
              <span className="text-[10px] font-mono tracking-wider text-purple-400 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-800/40">
                Level 4 — Histological Cross-Section
              </span>
              <h4 className="text-sm font-bold text-white mt-1">{specimen.name}</h4>
              <p className="text-[11px] text-slate-400">
                Stain: <span className="text-slate-300">{specimen.stain}</span> • Magnifications: {specimen.magnifications.join(', ')}
              </p>
            </div>
            {onOpenMicroscopicModal && (
              <button
                onClick={() => onOpenMicroscopicModal(specimen.id)}
                className="px-2.5 py-1 text-xs bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/40 rounded-lg flex items-center gap-1 transition"
                title="Open high-magnification specimen viewer"
              >
                <span>Explore</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            {specimen.description}
          </p>

          <div className="space-y-2 flex-1">
            <div className="text-[11px] font-bold text-cyan-400 tracking-wider uppercase">
              Cellular Layers & Micro-Structures:
            </div>
            {specimen.layersAndCells.slice(0, 3).map((cell, idx) => (
              <div key={idx} className="p-2 rounded-lg bg-slate-900/70 border border-slate-800 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-white">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cell.color }} />
                  {cell.name}
                </div>
                <div className="text-[11px] text-slate-300 mt-1">{cell.function}</div>
                <div className="text-[10px] text-amber-300/90 font-mono mt-1 bg-amber-950/30 px-1.5 py-0.5 rounded border border-amber-800/30">
                  NEET Fact: {cell.neetFact}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 p-2 bg-slate-900/90 border border-slate-800 rounded-lg text-[11px] text-slate-300">
            <strong className="text-purple-300">Physiology:</strong> {specimen.physiologicalSummary}
          </div>
        </div>
      );
    }

    return null;
  };

  // If a single panel is maximized by the user, show only that panel
  if (maximizedPanelId) {
    const p = panels.find(item => item.id === maximizedPanelId) || panels[0];
    const badge = getLevelBadge(p.level);
    const BadgeIcon = badge.icon;

    return (
      <div className="w-full h-full flex flex-col bg-[#070a14] rounded-xl overflow-hidden border border-cyan-800/50 shadow-2xl relative">
        {/* Panel Header */}
        <div className="h-10 px-3 bg-slate-950/90 border-b border-cyan-900/40 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${badge.color}`}>
              <BadgeIcon className="w-3 h-3" />
              {badge.label}
            </span>
            <span className="text-xs font-semibold text-white truncate max-w-[280px]">
              {p.title}
            </span>
            <span className="text-[10px] text-slate-400 font-mono hidden md:inline">
              ({p.technologyDescription})
            </span>
          </div>

          <button
            onClick={() => setMaximizedPanelId(null)}
            className="px-2 py-1 bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/40 rounded-lg text-xs font-semibold flex items-center gap-1 transition shadow"
            title="Restore multi-panel grid layout"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>Restore Grid</span>
          </button>
        </div>

        {/* Panel Body */}
        <div className="flex-1 relative overflow-hidden">
          {renderPanelContent(p, true)}
        </div>
      </div>
    );
  }

  // 1-Panel Layout: Normal full-size single-model view
  if (panelCount <= 1) {
    const singlePanel = panels[0] || {
      id: 'default-3d',
      title: 'Level 1: Whole-Body Human Anatomy',
      level: 1,
      type: '3d-canvas',
      reason: 'General whole-body biological orientation.',
      is3dSupported: true,
      technologyDescription: 'Interactive 3D Anatomy Model'
    };


    return (
      <div className="w-full h-full relative overflow-hidden rounded-xl border border-cyan-900/40 shadow-2xl">
        {renderPanelContent(singlePanel, true)}
      </div>
    );
  }

  // 2-Panel Layout: Side-by-Side (50% / 50%) or Stacked on smaller screens
  if (panelCount === 2) {
    return (
      <div className="w-full h-full grid grid-cols-1 md:grid-cols-2 gap-2 bg-[#070a14] p-1 rounded-xl overflow-hidden">
        {panels.map((p, index) => {
          const badge = getLevelBadge(p.level);
          const BadgeIcon = badge.icon;
          return (
            <div
              key={p.id}
              className="flex flex-col rounded-lg overflow-hidden border border-cyan-900/50 bg-slate-950 shadow-lg relative h-full min-h-[220px]"
            >
              {/* Header */}
              <div className="h-8 px-2.5 bg-slate-900/90 border-b border-cyan-950/80 flex items-center justify-between shrink-0 z-10">
                <div className="flex items-center gap-1.5 truncate">
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border flex items-center gap-1 ${badge.color}`}>
                    <BadgeIcon className="w-2.5 h-2.5" />
                    L{p.level}
                  </span>
                  <span className="text-xs font-semibold text-white truncate max-w-[190px]" title={p.title}>
                    {p.title}
                  </span>
                </div>
                <button
                  onClick={() => setMaximizedPanelId(p.id)}
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-cyan-300 rounded transition"
                  title="Maximize this panel"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 relative overflow-hidden">
                {renderPanelContent(p, index === 0)}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // 3-Panel Layout: 1 Primary view (60%) + 2 Stacked Auxiliary views (40%)
  if (panelCount === 3) {
    const primary = panels[0];
    const secondaryA = panels[1];
    const secondaryB = panels[2];

    return (
      <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-2 bg-[#070a14] p-1 rounded-xl overflow-hidden">
        {/* Left Primary Panel (7 of 12 columns = ~58%) */}
        <div className="lg:col-span-7 flex flex-col rounded-lg overflow-hidden border border-cyan-900/60 bg-slate-950 shadow-lg h-full min-h-[260px]">
          <div className="h-8 px-3 bg-slate-900/90 border-b border-cyan-950 flex items-center justify-between shrink-0 z-10">
            <div className="flex items-center gap-1.5 truncate">
              <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${getLevelBadge(primary.level).color}`}>
                Level {primary.level}
              </span>
              <span className="text-xs font-bold text-white truncate">
                {primary.title}
              </span>
            </div>
            <button
              onClick={() => setMaximizedPanelId(primary.id)}
              className="p-1 hover:bg-slate-800 text-slate-400 hover:text-cyan-300 rounded transition"
              title="Maximize"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1 relative overflow-hidden">
            {renderPanelContent(primary, true)}
          </div>
        </div>

        {/* Right Auxiliary Stack (5 of 12 columns = ~42%) */}
        <div className="lg:col-span-5 grid grid-rows-2 gap-2 h-full min-h-[260px]">
          {[secondaryA, secondaryB].map((p) => {
            const badge = getLevelBadge(p.level);
            return (
              <div
                key={p.id}
                className="flex flex-col rounded-lg overflow-hidden border border-cyan-950/80 bg-slate-950 shadow relative"
              >
                <div className="h-7 px-2.5 bg-slate-900/80 border-b border-cyan-950 flex items-center justify-between shrink-0 z-10">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold border ${badge.color}`}>
                      L{p.level}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-200 truncate max-w-[160px]">
                      {p.title}
                    </span>
                  </div>
                  <button
                    onClick={() => setMaximizedPanelId(p.id)}
                    className="p-0.5 hover:bg-slate-800 text-slate-400 hover:text-cyan-300 rounded transition"
                    title="Maximize"
                  >
                    <Maximize2 className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex-1 relative overflow-hidden">
                  {renderPanelContent(p, false)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4-Panel Layout: Balanced 2x2 Grid representing the 4 Biological Levels
  return (
    <div className="w-full h-full grid grid-cols-1 md:grid-cols-2 grid-rows-2 gap-2 bg-[#070a14] p-1 rounded-xl overflow-hidden">
      {panels.slice(0, 4).map((p, index) => {
        const badge = getLevelBadge(p.level);
        const BadgeIcon = badge.icon;
        return (
          <div
            key={p.id}
            className="flex flex-col rounded-lg overflow-hidden border border-cyan-900/50 bg-slate-950 shadow relative h-full min-h-[190px]"
          >
            {/* Header */}
            <div className="h-7 px-2.5 bg-slate-900/90 border-b border-cyan-950 flex items-center justify-between shrink-0 z-10">
              <div className="flex items-center gap-1.5 truncate">
                <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold border flex items-center gap-1 ${badge.color}`}>
                  <BadgeIcon className="w-2.5 h-2.5" />
                  L{p.level}
                </span>
                <span className="text-[11px] font-bold text-white truncate max-w-[180px]" title={p.title}>
                  {p.title}
                </span>
              </div>
              <button
                onClick={() => setMaximizedPanelId(p.id)}
                className="p-0.5 hover:bg-slate-800 text-slate-400 hover:text-cyan-300 rounded transition"
                title="Enlarge this level to single-view"
              >
                <Maximize2 className="w-3 h-3" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 relative overflow-hidden">
              {renderPanelContent(p, index === 0)}
            </div>
          </div>
        );
      })}
    </div>
  );
};
