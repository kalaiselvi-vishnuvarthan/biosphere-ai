import React from 'react';
import {
  HeartPulse,
  Zap,
  RotateCcw,
  Maximize2,
  Minimize2,
  Eye,
  ChevronLeft,
  Layers,
  Dna,
  Atom
} from 'lucide-react';
import { useSimulationEngine, type CameraPreset } from '../engine/SimulationEngineContext';
import type { BiologicalLevel } from '../../../data/learningLab/learningLabTypes';

interface LabHeaderProps {
  onBackToHub: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const LabHeader: React.FC<LabHeaderProps> = ({
  onBackToHub,
  isFullscreen,
  onToggleFullscreen
}) => {
  const {
    activeModule,
    selectModule,
    activeLevel,
    transitionToLevel,
    setCameraPreset,
    sectionView,
    toggleSectionView,
    restoreAllStructures
  } = useSimulationEngine();

  const levelIcons: Record<BiologicalLevel, React.ReactNode> = {
    organ: <HeartPulse className="w-3.5 h-3.5" />,
    tissue: <Layers className="w-3.5 h-3.5" />,
    cell: <Dna className="w-3.5 h-3.5" />,
    organelle: <Atom className="w-3.5 h-3.5" />
  };

  return (
    <header className="h-14 bg-[#0a0f1d]/95 border-b border-cyan-950/70 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-3 shrink-0 z-20 backdrop-blur-md">
      {/* Left: Back button & Module Selector */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={onBackToHub}
          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-cyan-500/50 transition flex items-center gap-1 text-xs font-semibold"
          title="Return to 3D Learning Lab Hub"
        >
          <ChevronLeft className="w-4 h-4 text-cyan-400" />
          <span className="hidden sm:inline">Lab Hub</span>
        </button>

        {/* Module Switcher Tabs */}
        <div className="flex items-center bg-slate-950/80 p-0.5 rounded-xl border border-slate-800/80 shadow-inner">
          <button
            onClick={() => selectModule('cardiovascular')}
            className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeModule === 'cardiovascular'
                ? 'bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow-md shadow-rose-950/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5 text-rose-300" />
            <span className="truncate">Blood Circulation</span>
          </button>

          <button
            onClick={() => selectModule('nervous')}
            className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeModule === 'nervous'
                ? 'bg-gradient-to-r from-cyan-600 to-cyan-500 text-white shadow-md shadow-cyan-950/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-cyan-300" />
            <span className="truncate">Nervous System</span>
          </button>
        </div>
      </div>

      {/* Center: 3 Biological Levels Navigation (ORGAN -> TISSUE -> CELL -> ORGANELLE) */}
      <div className="flex items-center gap-1 sm:gap-2">
        <div className="flex items-center bg-slate-950/90 p-0.5 rounded-xl border border-cyan-900/40 shadow-lg shadow-cyan-950/20">
          {(['organ', 'tissue', 'cell', 'organelle'] as BiologicalLevel[]).map(lvl => {
            const isActive = activeLevel === lvl;
            return (
              <button
                key={lvl}
                onClick={() => transitionToLevel(lvl)}
                className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition flex items-center gap-1.5 ${
                  isActive
                    ? activeModule === 'cardiovascular'
                      ? 'bg-gradient-to-r from-rose-600 to-amber-600 text-white shadow-md shadow-rose-950/50 scale-[1.02]'
                      : 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-950/50 scale-[1.02]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
                title={`Explore ${lvl.toUpperCase()} level 3D models`}
              >
                {levelIcons[lvl]}
                <span>{lvl}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Camera Presets & View Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Camera Preset Quick Buttons */}
        <div className="hidden xl:flex items-center bg-slate-950/80 rounded-lg border border-slate-800 p-0.5 text-[11px] font-mono">
          {(['front', 'back', 'left', 'right', 'top'] as CameraPreset[]).map(preset => (
            <button
              key={preset}
              onClick={() => setCameraPreset(preset)}
              className="px-2 py-0.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 uppercase transition"
            >
              {preset}
            </button>
          ))}
        </div>

        {/* Camera Reset */}
        <button
          onClick={() => setCameraPreset('reset')}
          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-300 hover:border-cyan-500/50 transition"
          title="Reset Camera View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Section/Wireframe View Toggle */}
        <button
          onClick={toggleSectionView}
          className={`p-1.5 rounded-lg border transition ${
            sectionView
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/60'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
          }`}
          title="Toggle Section / Wireframe View"
        >
          <Eye className="w-4 h-4" />
        </button>

        {/* Reset All Hidden & Isolated */}
        <button
          onClick={restoreAllStructures}
          className="hidden md:inline-block px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-semibold text-slate-400 hover:text-white hover:border-slate-700 transition"
        >
          Restore All
        </button>

        {/* Fullscreen Toggle */}
        <button
          onClick={onToggleFullscreen}
          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-cyan-500/50 transition"
          title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
