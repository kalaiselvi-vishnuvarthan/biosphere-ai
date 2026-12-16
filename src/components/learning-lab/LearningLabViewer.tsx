import React, { useState, useRef } from 'react';
import { ResponsiveCanvas } from '../common/ResponsiveCanvas';
import { OrbitControls, Stars } from '@react-three/drei';
import {
  Sparkles,
  Info,
  Layers,
  PanelRightClose,
  Eye,
  RotateCcw
} from 'lucide-react';
import { useSimulationEngine } from './engine/SimulationEngineContext';
import { LabHeader } from './layout/LabHeader';
import { StructureTreePanel } from './layout/StructureTreePanel';
import { StructureDetailCard } from './layout/StructureDetailCard';
import { LabAiAssistantPanel } from './layout/LabAiAssistantPanel';
import { SimulationTimelinePanel } from './layout/SimulationTimelinePanel';
import { CardiovascularScene } from './cardiovascular/Heart3DScene';
import { NervousSystemScene } from './nervous/NervousSystem3DScene';
import { CameraDirector } from './engine/CameraDirector';
import type { AnatomicalStructure } from '../../data/learningLab/learningLabTypes';

interface LearningLabViewerProps {
  onBackToHub: () => void;
}

export const LearningLabViewer: React.FC<LearningLabViewerProps> = ({ onBackToHub }) => {
  const {
    activeModule,
    selectedStructure,
    selectStructure,
    restoreAllStructures,
    systemOpacity,
    setSystemOpacity,
    resetSystemOpacity,
    explodedView,
    explodedProgress,
    setExplodedProgress,
    toggleExplodedView,
    resetExplodedView
  } = useSimulationEngine();

  // Drawer states (open by default on desktop >= 1024px, collapsed on mobile for unobstructed 3D canvas)
  const [leftTreeOpen, setLeftTreeOpen] = useState(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 1024
  );
  const [rightPanelOpen, setRightPanelOpen] = useState(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 1024
  );
  const [bottomTimelineOpen, setBottomTimelineOpen] = useState(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 768
  );
  const [rightTab, setRightTab] = useState<'info' | 'ai'>('info');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handleAskAiAboutStructure = (_structure: AnatomicalStructure) => {
    setRightTab('ai');
    setRightPanelOpen(true);
  };

  return (
    <div
      ref={containerRef}
      className="flex flex-col h-viewport-lab w-full bg-[#050811] text-slate-100 overflow-hidden select-none font-sans"
    >
      {/* 1. Scientific Lab Header */}
      <LabHeader
        onBackToHub={onBackToHub}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {/* 2. Main Workspace Body (3D Canvas + Drawers) */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* Left Drawer: Hierarchical Anatomical Structure Tree */}
        <StructureTreePanel
          isOpen={leftTreeOpen}
          onToggle={() => setLeftTreeOpen(prev => !prev)}
        />

        {/* Center: 3D Scientific Canvas */}
        <div className="flex-1 h-full relative bg-[#040711]">
          {/* Subtle 3D Laboratory Grid / Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(6,182,212,0.06),transparent_70%)] pointer-events-none" />

          <ResponsiveCanvas
            camera={{ position: [0, 0.4, 4.2], fov: 45 }}
            gl={{ antialias: true, alpha: true }}
            shadows
            onPointerMissed={() => selectStructure(null)}
          >
            {/* Ambient & Directional Scientific Lighting */}
            <ambientLight intensity={0.65} />
            <directionalLight position={[10, 15, 10]} intensity={1.2} castShadow />
            <directionalLight position={[-10, -5, -10]} intensity={0.5} />
            <pointLight position={[0, 4, 2]} intensity={0.8} color="#38bdf8" />
            <pointLight position={[0, -3, 2]} intensity={0.5} color="#ec4899" />

            {/* Subtle background space stars */}
            <Stars radius={40} depth={30} count={600} factor={2} saturation={0.5} fade />

            {/* Camera transition choreographer */}
            <CameraDirector />

            {/* Active 3D Module Scene */}
            {activeModule === 'cardiovascular' ? (
              <CardiovascularScene />
            ) : (
              <NervousSystemScene />
            )}

            {/* Orbit Controls */}
            <OrbitControls
              makeDefault
              enableDamping
              dampingFactor={0.06}
              minDistance={1.2}
              maxDistance={12}
            />
          </ResponsiveCanvas>

          {/* Scientific HUD Overlay: SYSTEM OPACITY & EXPLODED VIEW */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 max-w-[calc(100vw-6rem)] flex flex-wrap items-center justify-center gap-2 sm:gap-3 bg-[#0a0f1d]/90 border border-cyan-800/40 backdrop-blur-md px-3 sm:px-4 py-2 rounded-2xl shadow-2xl">
            {/* 1. SYSTEM OPACITY */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Eye className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">System Opacity</span>
                <span className="sm:hidden">Opacity</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={systemOpacity}
                onChange={e => setSystemOpacity(parseFloat(e.target.value))}
                className="w-20 sm:w-28 accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                title="System Opacity (0% to 100%)"
              />
              <span className="text-[11px] sm:text-xs font-mono font-bold text-slate-300 w-9 text-right">
                {Math.round(systemOpacity * 100)}%
              </span>
              <button
                onClick={resetSystemOpacity}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 text-[10px] font-mono border border-slate-700 transition"
                title="Reset Opacity to 100%"
              >
                <RotateCcw className="w-3 h-3 text-cyan-400" />
              </button>
            </div>

            <div className="w-[1px] h-4 bg-slate-800 hidden sm:block" />

            {/* 2. EXPLODED VIEW */}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleExplodedView}
                className={`px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold uppercase tracking-wider transition flex items-center gap-1.5 ${
                  explodedView
                    ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 shadow-md shadow-amber-950/40 font-extrabold'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                }`}
                title="Toggle Exploded View for each organ"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Exploded View</span>
              </button>

              {explodedView && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={explodedProgress}
                    onChange={e => setExplodedProgress(parseFloat(e.target.value))}
                    className="w-16 sm:w-20 accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                    title="Separation distance"
                  />
                  <span className="text-[11px] font-mono text-amber-300 w-8 text-right">
                    {Math.round(explodedProgress * 100)}%
                  </span>
                  <button
                    onClick={resetExplodedView}
                    className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 text-[10px] font-mono border border-slate-700 transition"
                    title="Reset Exploded View"
                  >
                    <RotateCcw className="w-3 h-3 text-amber-400" />
                  </button>
                </div>
              )}
            </div>

            {/* Quick Restore All Button */}
            <button
              onClick={restoreAllStructures}
              className="p-1 sm:px-2 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-[10px] sm:text-[11px] text-slate-400 hover:text-white hover:border-slate-700 transition font-mono"
              title="Restore all hidden and isolated structures, reset opacity and explosion"
            >
              Reset All
            </button>
          </div>

          {/* Quick HUD Overlay */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
            {!rightPanelOpen && (
              <button
                onClick={() => setRightPanelOpen(true)}
                className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-cyan-900/50 text-cyan-400 shadow-xl backdrop-blur-md transition flex items-center gap-1.5"
                title="Open Biological Info & AI Panel"
              >
                <Info className="w-4 h-4" />
                <span className="text-xs font-bold text-white hidden sm:inline">Details & AI</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Drawer: Biological Detail & Gemini AI Assistant (Overlay on < lg, inline on lg+) */}
        {rightPanelOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-30 lg:hidden"
              onClick={() => setRightPanelOpen(false)}
              aria-hidden="true"
            />
            <aside className="fixed inset-y-0 right-0 z-40 w-[min(24rem,90vw)] lg:static lg:w-80 xl:w-96 lg:z-20 h-full lg:h-[calc(100vh-3.5rem)] bg-[#070b16]/95 border-l border-cyan-950/70 flex flex-col backdrop-blur-md shrink-0 shadow-2xl">
            {/* Right Tabs Header */}
            <div className="p-2.5 border-b border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center bg-slate-900/90 p-0.5 rounded-lg border border-slate-800">
                <button
                  onClick={() => setRightTab('info')}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition flex items-center gap-1.5 ${
                    rightTab === 'info'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>Structure Info</span>
                </button>

                <button
                  onClick={() => setRightTab('ai')}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition flex items-center gap-1.5 ${
                    rightTab === 'ai'
                      ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Gemini AI Tutor</span>
                </button>
              </div>

              <button
                onClick={() => setRightPanelOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                title="Collapse Panel"
              >
                <PanelRightClose className="w-4 h-4" />
              </button>
            </div>

            {/* Right Tab Content */}
            <div className="flex-1 overflow-y-auto">
              {rightTab === 'info' ? (
                selectedStructure ? (
                  <StructureDetailCard
                    structure={selectedStructure}
                    onAskAiAboutStructure={handleAskAiAboutStructure}
                  />
                ) : (
                  <div className="p-6 text-center space-y-3 text-slate-400 my-auto">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-950/40 border border-cyan-800/40 text-cyan-400 mx-auto flex items-center justify-center">
                      <Layers className="w-6 h-6 animate-pulse" />
                    </div>
                    <h4 className="text-sm font-bold text-white">No Structure Selected</h4>
                    <p className="text-xs leading-relaxed text-slate-400 max-w-xs mx-auto">
                      Click any 3D organ, chamber, vessel, nerve, or neuron structure in the viewer or select one from the left anatomical tree.
                    </p>
                  </div>
                )
              ) : (
                <LabAiAssistantPanel />
              )}
            </div>
          </aside>
          </>
        )}
      </div>

      {/* 3. Bottom Drawer: Simulation Timeline & Playback Toolbar */}
      <SimulationTimelinePanel
        isOpen={bottomTimelineOpen}
        onToggle={() => setBottomTimelineOpen(prev => !prev)}
      />
    </div>
  );
};
