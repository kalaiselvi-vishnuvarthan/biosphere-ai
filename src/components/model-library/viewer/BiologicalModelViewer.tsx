import React, { useState, useEffect, Suspense } from 'react';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  Layers,
  Eye,
  EyeOff,
  Sparkles,
  Info,
  ShieldCheck,
  Search,
  Box,
  Tag,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { Heart3DCanvas, type HeartViewMode } from './Heart3DCanvas';
import { Neuron3DCanvas, type NeuronViewMode } from './Neuron3DCanvas';
import { Rbc3DCanvas } from './Rbc3DCanvas';
import { Wbc3DCanvas } from './Wbc3DCanvas';
import { Brain3DCanvas, type BrainViewMode } from './Brain3DCanvas';
import { Sperm3DCanvas } from './Sperm3DCanvas';
import { Ovum3DCanvas } from './Ovum3DCanvas';
import { Lungs3DCanvas, type LungsViewMode } from './Lungs3DCanvas';
import { Liver3DCanvas, type LiverViewMode } from './Liver3DCanvas';
import { Kidney3DCanvas, type KidneyViewMode } from './Kidney3DCanvas';
import { ModelAiAssistant } from './ModelAiAssistant';
import { CompactViewerControlsDock } from './CompactViewerControlsDock';
import { GlobalLabelManager } from './GlobalLabelManager';
import { ViewportLoadingOverlay } from './ViewportLoadingOverlay';
import {
  loadModelLabels,
  saveModelLabels,
  resetModelLabels,
  type Biological3DLabel,
} from '../../../data/biologicalLibrary/models/globalModelLabels';
import type { BiologicalModelEntry, BiologicalStructure, BiologicalHierarchyLevel } from '../../../data/biologicalLibrary/biologicalModelTypes';

interface BiologicalModelViewerProps {
  model: BiologicalModelEntry;
  onBackToLibrary: () => void;
}

interface ViewportBoundaryState {
  hasError: boolean;
  message: string;
}

class ModelViewportBoundary extends React.Component<
  { children: React.ReactNode; modelName: string; onRetry: () => void; onBackToLibrary: () => void },
  ViewportBoundaryState
> {
  constructor(props: { children: React.ReactNode; modelName: string; onRetry: () => void; onBackToLibrary: () => void }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: any): ViewportBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unable to initialize the interactive 3D WebGL scene.',
    };
  }

  componentDidCatch(error: any) {
    console.error('[BiologicalModelViewer] 3D viewport boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#070B14] border border-white/[0.06]">
          <div className="max-w-md space-y-4 p-6 rounded-2xl bg-[#0A1220] border border-rose-500/30 shadow-2xl">
            <div className="w-11 h-11 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">Could not load {this.props.modelName} 3D view</h3>
              <p className="text-xs text-[#A5B4C7] leading-relaxed break-words">{this.state.message}</p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  this.props.onRetry();
                }}
                className="px-3.5 py-2 rounded-lg bg-[#20D5C2] hover:bg-[#1bbba9] text-[#070B14] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry 3D Model</span>
              </button>
              <button
                type="button"
                onClick={this.props.onBackToLibrary}
                className="px-3.5 py-2 rounded-lg bg-[#101B2B] hover:bg-[#152337] text-slate-200 border border-white/[0.1] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Library</span>
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const BiologicalModelViewer: React.FC<BiologicalModelViewerProps> = ({
  model,
  onBackToLibrary,
}) => {
  // Navigation & Hierarchy
  const [hierarchyLevel, setHierarchyLevel] = useState<BiologicalHierarchyLevel>('organ');
  const [heartViewMode, setHeartViewMode] = useState<HeartViewMode>('segmented');
  const [neuronViewMode, setNeuronViewMode] = useState<NeuronViewMode>('segmented');
  const [brainViewMode, setBrainViewMode] = useState<BrainViewMode>('segmented');
  const [lungsViewMode, setLungsViewMode] = useState<LungsViewMode>('segmented');
  const [liverViewMode, setLiverViewMode] = useState<LiverViewMode>('segmented');
  const [kidneyViewMode, setKidneyViewMode] = useState<KidneyViewMode>('coronal_section');

  // 3D Controls
  const [selectedStructure, setSelectedStructure] = useState<BiologicalStructure | null>(null);
  const [systemOpacity, setSystemOpacity] = useState<number>(1.0); // 1.0 = 100%
  const [explodedAmount, setExplodedAmount] = useState<number>(0.0); // 0.0 = 0%
  const [isolatedStructureId, setIsolatedStructureId] = useState<string | null>(null);
  const [showLabels, setShowLabels] = useState<boolean>(false);
  const [hiddenStructureIds, setHiddenStructureIds] = useState<Set<string>>(new Set());

  // Panels & Tabs
  const [structureSearch, setStructureSearch] = useState<string>('');
  const [rightPanelTab, setRightPanelTab] = useState<'info' | 'labels' | 'ai' | 'attribution'>('info');
  const [leftPanelOpen, setLeftPanelOpen] = useState<boolean>(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 1024
  );
  const [rightPanelOpen, setRightPanelOpen] = useState<boolean>(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 1024
  );
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [viewerRetryKey, setViewerRetryKey] = useState<number>(0);
  const [viewerResetCount, setViewerResetCount] = useState<number>(0);

  // Dynamic Global 3D Model Labels
  const [modelLabels, setModelLabels] = useState<Biological3DLabel[]>(() => loadModelLabels(model));
  const [activeLabelId, setActiveLabelId] = useState<string | null>(null);

  const handleModelLabelsChange = (updated: Biological3DLabel[]) => {
    setModelLabels(updated);
    saveModelLabels(model.id, updated);
  };

  const handleResetModelLabels = () => {
    const defaults = resetModelLabels(model);
    setModelLabels(defaults);
    setActiveLabelId(null);
  };

  // Reset view state when model changes
  useEffect(() => {
    setHierarchyLevel('organ');
    setBrainViewMode('segmented');
    setLungsViewMode('segmented');
    setLiverViewMode('segmented');
    setKidneyViewMode('coronal_section');
    setSelectedStructure(null);
    setIsolatedStructureId(null);
    setExplodedAmount(0);
    setSystemOpacity(1.0);
    setHiddenStructureIds(new Set());
    setStructureSearch('');
    setModelLabels(loadModelLabels(model));
    setActiveLabelId(null);
  }, [model.id]);

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => { });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => { });
        setIsFullscreen(false);
      }
    }
  };

  // Visibility toggle per structure
  const toggleStructureVisibility = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHiddenStructureIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Filter structures list
  const structures = model.structures || [];
  const filteredStructures = structures.filter(
    (s) =>
      s.name.toLowerCase().includes(structureSearch.toLowerCase()) ||
      s.scientificName.toLowerCase().includes(structureSearch.toLowerCase()) ||
      s.category.toLowerCase().includes(structureSearch.toLowerCase())
  );

  const activeHierarchy = model.hierarchy?.[hierarchyLevel];

  const sharedDockProps = {
    model,
    hierarchyLevel,
    heartViewMode,
    neuronViewMode,
    brainViewMode,
    systemOpacity,
    onSystemOpacityChange: setSystemOpacity,
    explodedAmount,
    onExplodedAmountChange: setExplodedAmount,
    isolatedStructureId,
    onToggleIsolate: () => {
      if (isolatedStructureId) {
        setIsolatedStructureId(null);
      } else if (selectedStructure) {
        setIsolatedStructureId(selectedStructure.id);
      }
    },
    selectedStructure,
    showLabels,
    onToggleLabels: () => setShowLabels((prev) => !prev),
    onResetView: () => {
      setSelectedStructure(null);
      setIsolatedStructureId(null);
      setSystemOpacity(1.0);
      setExplodedAmount(0.0);
      setViewerResetCount((c) => c + 1);
    },
  };

  return (
    <div className="relative w-full h-viewport-app flex flex-col bg-[#07111F] text-slate-100 overflow-hidden select-none">
      {/* =========================================================================
          TOP NAVIGATION & STATUS BAR
         ========================================================================= */}
      <header className="h-14 bg-[#07111F]/85 border-b border-teal-500/15 backdrop-blur-md px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0 z-30">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={onBackToLibrary}
            data-testid="back-to-library-btn"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden xs:inline sm:inline">Library</span>
          </button>

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-rose-950/80 text-rose-300 border border-rose-800/60 shrink-0">
              {model.id}
            </span>
            <h1 className="text-xs sm:text-sm font-bold text-slate-100 flex items-center gap-2 truncate">
              <span className="truncate">{model.name}</span>
              <span className="text-xs text-slate-400 font-normal hidden md:inline italic shrink-0">
                ({model.scientificName})
              </span>
            </h1>
          </div>
        </div>

        {/* Biological Hierarchy Breadcrumbs */}
        {model.supportsHierarchy && (
          <div className="hidden lg:flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
            <span className="text-[10px] font-semibold text-slate-400 px-2 uppercase tracking-wider">
              Hierarchy:
            </span>

            <button
              onClick={() => {
                setHierarchyLevel('organ');
                setSelectedStructure(null);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${hierarchyLevel === 'organ'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
            >
              Organ · {model.hierarchy?.organ?.name || model.name}
            </button>

            <span className="text-slate-600 text-xs">→</span>

            <button
              onClick={() => {
                setHierarchyLevel('tissue');
                setSelectedStructure(null);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${hierarchyLevel === 'tissue'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
            >
              Tissue · {model.hierarchy?.tissue?.name || 'Tissue Layer'}
            </button>

            <span className="text-slate-600 text-xs">→</span>

            <button
              onClick={() => {
                setHierarchyLevel('cell');
                setSelectedStructure(null);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${hierarchyLevel === 'cell'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
            >
              Cell · {model.hierarchy?.cell?.name || 'Cellular Unit'}
            </button>
          </div>
        )}

        {/* Right Action Icons */}
        <div className="flex items-center gap-2">
          {/* Organ View Mode Selector for Heart (BIO-001) */}
          {hierarchyLevel === 'organ' && model.id === 'BIO-001' && (
            <div className="hidden sm:flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setHeartViewMode('segmented')}
                className={`px-2 py-1 rounded font-medium transition-colors ${heartViewMode === 'segmented' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Segmented 11-Part Anatomical Heart (Explodable)"
              >
                Segmented
              </button>
              <button
                onClick={() => setHeartViewMode('sectioned')}
                className={`px-2 py-1 rounded font-medium transition-colors ${heartViewMode === 'sectioned' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Internal Sectioned View (Valves & Septum)"
              >
                Cross-Section
              </button>
              <button
                onClick={() => setHeartViewMode('surface')}
                className={`px-2 py-1 rounded font-medium transition-colors ${heartViewMode === 'surface' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="NIH 3D Surface Model (3DPX-022787)"
              >
                NIH Surface
              </button>
            </div>
          )}

          {/* Organ View Mode Selector for Neuron (BIO-002) */}
          {hierarchyLevel === 'organ' && model.id === 'BIO-002' && (
            <div className="hidden sm:flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setNeuronViewMode('segmented')}
                className={`px-2 py-1 rounded font-medium transition-colors ${neuronViewMode === 'segmented' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Segmented Multipolar Neuron Anatomy"
              >
                Segmented
              </button>
              <button
                onClick={() => setNeuronViewMode('surface')}
                className={`px-2 py-1 rounded font-medium transition-colors ${neuronViewMode === 'surface' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="NIH 3D Surface Geometry (3DPX-020580)"
              >
                NIH 3D Scan
              </button>
            </div>
          )}

          {/* Organ View Mode Selector for Brain (BIO-005) */}
          {hierarchyLevel === 'organ' && model.id === 'BIO-005' && (
            <div className="hidden sm:flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setBrainViewMode('segmented')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${brainViewMode === 'segmented' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Segmented 13-Part Anatomical Lobes & Core (Allen Brain Atlas)"
              >
                Allen Atlas (Segmented)
              </button>
              <button
                onClick={() => setBrainViewMode('surface')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${brainViewMode === 'surface' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="NIH 3D Continuous Cortex Surface Scan (3DPX-021160)"
              >
                NIH 3D Scan (Surface)
              </button>
            </div>
          )}

          {/* Organ View Mode Selector for Lungs (BIO-008) */}
          {hierarchyLevel === 'organ' && model.id === 'BIO-008' && (
            <div className="hidden sm:flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setLungsViewMode('segmented')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${lungsViewMode === 'segmented' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Lobar Anatomy & Bronchial Tree"
              >
                Lobar Anatomy
              </button>
              <button
                onClick={() => setLungsViewMode('airway')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${lungsViewMode === 'airway' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Bronchial Tree & Vasculature"
              >
                Airway Tree
              </button>
              <button
                onClick={() => setLungsViewMode('alveolar')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${lungsViewMode === 'alveolar' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Alveolar Gas Exchange Unit"
              >
                Alveolar Unit
              </button>
            </div>
          )}

          {/* Organ View Mode Selector for Liver (BIO-009) */}
          {hierarchyLevel === 'organ' && model.id === 'BIO-009' && (
            <div className="hidden sm:flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setLiverViewMode('segmented')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${liverViewMode === 'segmented' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Gross Lobes & Biliary System"
              >
                Gross Lobes
              </button>
              <button
                onClick={() => setLiverViewMode('vascular')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${liverViewMode === 'vascular' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Porta Hepatis & Draining IVC"
              >
                Porta Hepatis
              </button>
              <button
                onClick={() => setLiverViewMode('lobule')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${liverViewMode === 'lobule' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Classic Hexagonal Lobule & Triads"
              >
                Hepatic Lobule
              </button>
            </div>
          )}

          {/* Organ View Mode Selector for Kidney (BIO-010) */}
          {hierarchyLevel === 'organ' && model.id === 'BIO-010' && (
            <div className="hidden sm:flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setKidneyViewMode('coronal_section')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${kidneyViewMode === 'coronal_section' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Coronal Cross-Section: Pyramids, Calyces & Pelvis"
              >
                Coronal Section
              </button>
              <button
                onClick={() => setKidneyViewMode('external')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${kidneyViewMode === 'external' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="External Reniform: Capsule & Hilum"
              >
                External Capsule
              </button>
              <button
                onClick={() => setKidneyViewMode('nephron')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${kidneyViewMode === 'nephron' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Microscopic Functional Nephron Unit"
              >
                Nephron Unit
              </button>
            </div>
          )}

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile / Tablet Compact Hierarchy & View Mode Bar (Hidden on lg+ desktop) */}
      {(model.supportsHierarchy ||
        (hierarchyLevel === 'organ' &&
          ['BIO-001', 'BIO-002', 'BIO-005', 'BIO-008', 'BIO-009', 'BIO-010'].includes(model.id))) && (
        <div className="lg:hidden bg-[#060c18]/95 border-b border-cyan-950/60 px-2.5 py-1.5 flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0 z-20">
          {model.supportsHierarchy && (
            <div className="flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 shrink-0 text-[11px]">
              <button
                onClick={() => {
                  setHierarchyLevel('organ');
                  setSelectedStructure(null);
                }}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap transition-colors ${
                  hierarchyLevel === 'organ' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Organ
              </button>
              <button
                onClick={() => {
                  setHierarchyLevel('tissue');
                  setSelectedStructure(null);
                }}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap transition-colors ${
                  hierarchyLevel === 'tissue' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Tissue
              </button>
              <button
                onClick={() => {
                  setHierarchyLevel('cell');
                  setSelectedStructure(null);
                }}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap transition-colors ${
                  hierarchyLevel === 'cell' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Cell
              </button>
            </div>
          )}

          {hierarchyLevel === 'organ' && model.id === 'BIO-001' && (
            <div className="sm:hidden flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 shrink-0 text-[11px]">
              <button
                onClick={() => setHeartViewMode('segmented')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${heartViewMode === 'segmented' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Segmented
              </button>
              <button
                onClick={() => setHeartViewMode('sectioned')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${heartViewMode === 'sectioned' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Cross-Section
              </button>
              <button
                onClick={() => setHeartViewMode('surface')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${heartViewMode === 'surface' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Surface
              </button>
            </div>
          )}

          {hierarchyLevel === 'organ' && model.id === 'BIO-002' && (
            <div className="sm:hidden flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 shrink-0 text-[11px]">
              <button
                onClick={() => setNeuronViewMode('segmented')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${neuronViewMode === 'segmented' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Segmented
              </button>
              <button
                onClick={() => setNeuronViewMode('surface')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${neuronViewMode === 'surface' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                NIH 3D Scan
              </button>
            </div>
          )}

          {hierarchyLevel === 'organ' && model.id === 'BIO-005' && (
            <div className="sm:hidden flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 shrink-0 text-[11px]">
              <button
                onClick={() => setBrainViewMode('segmented')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${brainViewMode === 'segmented' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Allen Atlas
              </button>
              <button
                onClick={() => setBrainViewMode('surface')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${brainViewMode === 'surface' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Surface Scan
              </button>
            </div>
          )}

          {hierarchyLevel === 'organ' && model.id === 'BIO-008' && (
            <div className="sm:hidden flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 shrink-0 text-[11px]">
              <button
                onClick={() => setLungsViewMode('segmented')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${lungsViewMode === 'segmented' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Lobar Anatomy
              </button>
              <button
                onClick={() => setLungsViewMode('airway')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${lungsViewMode === 'airway' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Airway Tree
              </button>
              <button
                onClick={() => setLungsViewMode('alveolar')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${lungsViewMode === 'alveolar' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Alveolar Unit
              </button>
            </div>
          )}

          {hierarchyLevel === 'organ' && model.id === 'BIO-009' && (
            <div className="sm:hidden flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 shrink-0 text-[11px]">
              <button
                onClick={() => setLiverViewMode('segmented')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${liverViewMode === 'segmented' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Gross Lobes
              </button>
              <button
                onClick={() => setLiverViewMode('vascular')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${liverViewMode === 'vascular' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Porta Hepatis
              </button>
              <button
                onClick={() => setLiverViewMode('lobule')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${liverViewMode === 'lobule' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Hepatic Lobule
              </button>
            </div>
          )}

          {hierarchyLevel === 'organ' && model.id === 'BIO-010' && (
            <div className="sm:hidden flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 shrink-0 text-[11px]">
              <button
                onClick={() => setKidneyViewMode('coronal_section')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${kidneyViewMode === 'coronal_section' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Coronal Section
              </button>
              <button
                onClick={() => setKidneyViewMode('external')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${kidneyViewMode === 'external' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                External Capsule
              </button>
              <button
                onClick={() => setKidneyViewMode('nephron')}
                className={`px-2 py-1 rounded font-medium whitespace-nowrap ${kidneyViewMode === 'nephron' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Nephron Unit
              </button>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          MAIN WORKSPACE AREA: LEFT TREE + 3D CANVAS + RIGHT DETAILS/AI
         ========================================================================= */}
      <div className="relative flex-1 flex overflow-hidden">
        {/* ---------------------------------------------------------------------
            LEFT PANEL: STRUCTURE TREE (Overlay drawer below lg, inline on lg+)
           --------------------------------------------------------------------- */}
        {leftPanelOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-30 lg:hidden"
              onClick={() => setLeftPanelOpen(false)}
              aria-hidden="true"
            />
            <aside className="fixed inset-y-0 left-0 z-40 w-[min(19rem,88vw)] lg:static lg:w-72 lg:z-20 bg-[#080d1a]/95 border-r border-cyan-950/60 backdrop-blur-md flex flex-col shrink-0 shadow-2xl lg:shadow-none">
            <div className="p-3 border-b border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-slate-200">
                  {hierarchyLevel === 'organ' ? `${model.name} Anatomy` : `${hierarchyLevel.toUpperCase()} Structures`}
                </span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 text-slate-400 font-mono">
                  {structures.length}
                </span>
              </div>
              <button
                onClick={() => setLeftPanelOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-xs p-1"
                title="Collapse sidebar"
              >
                ✕
              </button>
            </div>

            {/* Search box */}
            <div className="p-2.5 border-b border-slate-800/60">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={structureSearch}
                  onChange={(e) => setStructureSearch(e.target.value)}
                  placeholder={`Search ${model.name.toLowerCase()} structures...`}
                  className="w-full bg-slate-900 text-slate-200 text-xs rounded-lg pl-8 pr-3 py-1.5 border border-slate-800 focus:outline-none focus:border-cyan-500 placeholder-slate-500"
                />
              </div>
            </div>

            {/* Structure List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {filteredStructures.map((struct) => {
                const isSelected = selectedStructure?.id === struct.id;
                const isHidden = hiddenStructureIds.has(struct.id);
                const isIsolated = isolatedStructureId === struct.id;

                return (
                  <div
                    key={struct.id}
                    onClick={() => setSelectedStructure(isSelected ? null : struct)}
                    className={`group flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer transition-all border ${isSelected
                        ? 'bg-cyan-950/70 border-cyan-500/60 text-cyan-200 shadow-sm shadow-cyan-950'
                        : isIsolated
                          ? 'bg-amber-950/60 border-amber-500/50 text-amber-200'
                          : 'bg-slate-900/40 hover:bg-slate-800/60 border-slate-800/40 text-slate-300'
                      }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: struct.color }}
                      />
                      <div className="truncate">
                        <div className="font-medium truncate">{struct.name}</div>
                        <div className="text-[10px] text-slate-400 italic truncate">{struct.scientificName}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => toggleStructureVisibility(struct.id, e)}
                        className={`p-1 rounded hover:bg-slate-800 transition-colors ${isHidden ? 'text-slate-600' : 'text-slate-400 hover:text-slate-200'
                          }`}
                        title={isHidden ? 'Show Structure' : 'Hide Structure'}
                      >
                        {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Actions Footer */}
            <div className="p-2 border-t border-slate-800/80 bg-[#060a14] flex items-center justify-between text-[11px] text-slate-400">
              <button
                onClick={() => {
                  setSelectedStructure(null);
                  setIsolatedStructureId(null);
                  setHiddenStructureIds(new Set());
                }}
                className="hover:text-cyan-300 transition-colors"
              >
                Reset Selection
              </button>
              <button
                onClick={() => {
                  if (hiddenStructureIds.size > 0) {
                    setHiddenStructureIds(new Set());
                  } else {
                    setHiddenStructureIds(new Set(structures.map((s) => s.id)));
                  }
                }}
                className="hover:text-cyan-300 transition-colors"
              >
                {hiddenStructureIds.size > 0 ? 'Show All' : 'Hide All'}
              </button>
            </div>
          </aside>
          </>
        )}

        {/* ---------------------------------------------------------------------
            CENTER: INTERACTIVE 3D CANVAS & FLOATING CONTROL BARS
           --------------------------------------------------------------------- */}
        <div className="relative flex-1 flex flex-col min-w-0 min-h-0">
          {/* Collapse/Expand Left Panel Toggle */}
          {!leftPanelOpen && (
            <button
              onClick={() => setLeftPanelOpen(true)}
              className="absolute top-4 left-4 z-30 p-2 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500 backdrop-blur-md shadow-lg transition-all"
              title="Open Structure Tree"
            >
              <Layers className="w-4 h-4" />
            </button>
          )}

          {/* 3D Scene */}
          <div className="relative flex-1 w-full h-full min-h-0">
            <ModelViewportBoundary
              key={`${model.id}-${viewerRetryKey}`}
              modelName={model.name}
              onRetry={() => setViewerRetryKey((k) => k + 1)}
              onBackToLibrary={onBackToLibrary}
            >
              <Suspense fallback={<ViewportLoadingOverlay modelName={model.name} />}>
                {model.id === 'BIO-001' && (
                  <Heart3DCanvas
                    hierarchyLevel={hierarchyLevel}
                    viewMode={heartViewMode}
                    selectedStructureId={selectedStructure?.id || null}
                    onSelectStructure={(struct) => setSelectedStructure(struct)}
                    systemOpacity={systemOpacity}
                    explodedAmount={explodedAmount}
                    isolatedStructureId={isolatedStructureId}
                    showLabels={showLabels}
                    hiddenStructureIds={hiddenStructureIds}
                    labels={modelLabels}
                    activeLabelId={activeLabelId}
                    onSelectLabel={(lbl) => setActiveLabelId(lbl?.id || null)}
                    rightPanelOpen={rightPanelOpen}
                  />
                )}

                {model.id === 'BIO-002' && (
                  <Neuron3DCanvas
                    hierarchyLevel={hierarchyLevel}
                    viewMode={neuronViewMode}
                    selectedStructureId={selectedStructure?.id || null}
                    onSelectStructure={(struct) => setSelectedStructure(struct)}
                    systemOpacity={systemOpacity}
                    explodedAmount={explodedAmount}
                    isolatedStructureId={isolatedStructureId}
                    showLabels={showLabels}
                    hiddenStructureIds={hiddenStructureIds}
                    labels={modelLabels}
                    activeLabelId={activeLabelId}
                    onSelectLabel={(lbl) => setActiveLabelId(lbl?.id || null)}
                    rightPanelOpen={rightPanelOpen}
                  />
                )}

                {model.id === 'BIO-003' && (
                  <Rbc3DCanvas
                    hierarchyLevel={hierarchyLevel}
                    selectedStructureId={selectedStructure?.id || null}
                    onSelectStructure={(struct) => setSelectedStructure(struct)}
                    systemOpacity={systemOpacity}
                    explodedAmount={explodedAmount}
                    isolatedStructureId={isolatedStructureId}
                    showLabels={showLabels}
                    hiddenStructureIds={hiddenStructureIds}
                    labels={modelLabels}
                    activeLabelId={activeLabelId}
                    onSelectLabel={(lbl) => setActiveLabelId(lbl?.id || null)}
                    rightPanelOpen={rightPanelOpen}
                  />
                )}

                {model.id === 'BIO-004' && (
                  <Wbc3DCanvas
                    hierarchyLevel={hierarchyLevel}
                    selectedStructureId={selectedStructure?.id || null}
                    onSelectStructure={(struct) => setSelectedStructure(struct)}
                    systemOpacity={systemOpacity}
                    explodedAmount={explodedAmount}
                    isolatedStructureId={isolatedStructureId}
                    showLabels={showLabels}
                    hiddenStructureIds={hiddenStructureIds}
                    labels={modelLabels}
                    activeLabelId={activeLabelId}
                    onSelectLabel={(lbl) => setActiveLabelId(lbl?.id || null)}
                    rightPanelOpen={rightPanelOpen}
                  />
                )}

                {model.id === 'BIO-005' && (
                  <Brain3DCanvas
                    hierarchyLevel={hierarchyLevel}
                    viewMode={brainViewMode}
                    selectedStructureId={selectedStructure?.id || null}
                    onSelectStructure={(struct) => setSelectedStructure(struct)}
                    systemOpacity={systemOpacity}
                    explodedAmount={explodedAmount}
                    isolatedStructureId={isolatedStructureId}
                    showLabels={showLabels}
                    hiddenStructureIds={hiddenStructureIds}
                    labels={modelLabels}
                    activeLabelId={activeLabelId}
                    onSelectLabel={(lbl) => setActiveLabelId(lbl?.id || null)}
                    rightPanelOpen={rightPanelOpen}
                  />
                )}

                {model.id === 'BIO-006' && (
                  <Sperm3DCanvas
                    hierarchyLevel={hierarchyLevel}
                    selectedStructureId={selectedStructure?.id || null}
                    onSelectStructure={(struct) => setSelectedStructure(struct)}
                    systemOpacity={systemOpacity}
                    explodedAmount={explodedAmount}
                    isolatedStructureId={isolatedStructureId}
                    showLabels={showLabels}
                    hiddenStructureIds={hiddenStructureIds}
                    labels={modelLabels}
                    activeLabelId={activeLabelId}
                    onSelectLabel={(lbl) => setActiveLabelId(lbl?.id || null)}
                    rightPanelOpen={rightPanelOpen}
                  />
                )}

                {model.id === 'BIO-007' && (
                  <Ovum3DCanvas
                    hierarchyLevel={hierarchyLevel}
                    selectedStructureId={selectedStructure?.id || null}
                    onSelectStructure={(struct) => setSelectedStructure(struct)}
                    systemOpacity={systemOpacity}
                    explodedAmount={explodedAmount}
                    isolatedStructureId={isolatedStructureId}
                    showLabels={showLabels}
                    hiddenStructureIds={hiddenStructureIds}
                    labels={modelLabels}
                    activeLabelId={activeLabelId}
                    onSelectLabel={(lbl) => setActiveLabelId(lbl?.id || null)}
                    rightPanelOpen={rightPanelOpen}
                  />
                )}

                {model.id === 'BIO-008' && (
                  <Lungs3DCanvas
                    hierarchyLevel={hierarchyLevel}
                    viewMode={lungsViewMode}
                    selectedStructureId={selectedStructure?.id || null}
                    onSelectStructure={(struct) => setSelectedStructure(struct)}
                    systemOpacity={systemOpacity}
                    explodedAmount={explodedAmount}
                    isolatedStructureId={isolatedStructureId}
                    showLabels={showLabels}
                    hiddenStructureIds={hiddenStructureIds}
                    labels={modelLabels}
                    activeLabelId={activeLabelId}
                    onSelectLabel={(lbl) => setActiveLabelId(lbl?.id || null)}
                    rightPanelOpen={rightPanelOpen}
                  />
                )}

                {model.id === 'BIO-009' && (
                  <Liver3DCanvas
                    hierarchyLevel={hierarchyLevel}
                    viewMode={liverViewMode}
                    selectedStructureId={selectedStructure?.id || null}
                    onSelectStructure={(struct) => setSelectedStructure(struct)}
                    systemOpacity={systemOpacity}
                    explodedAmount={explodedAmount}
                    isolatedStructureId={isolatedStructureId}
                    showLabels={showLabels}
                    hiddenStructureIds={hiddenStructureIds}
                    labels={modelLabels}
                    activeLabelId={activeLabelId}
                    onSelectLabel={(lbl) => setActiveLabelId(lbl?.id || null)}
                    rightPanelOpen={rightPanelOpen}
                  />
                )}

                {model.id === 'BIO-010' && (
                  <Kidney3DCanvas
                    hierarchyLevel={hierarchyLevel}
                    viewMode={kidneyViewMode}
                    onViewModeChange={setKidneyViewMode}
                    selectedStructureId={selectedStructure?.id || null}
                    onSelectStructure={(struct) => setSelectedStructure(struct)}
                    systemOpacity={systemOpacity}
                    explodedAmount={explodedAmount}
                    isolatedStructureId={isolatedStructureId}
                    showLabels={showLabels}
                    hiddenStructureIds={hiddenStructureIds}
                    labels={modelLabels}
                    activeLabelId={activeLabelId}
                    onSelectLabel={(lbl) => setActiveLabelId(lbl?.id || null)}
                    leftPanelOpen={leftPanelOpen}
                    rightPanelOpen={rightPanelOpen}
                    resetTrigger={viewerResetCount}
                  />
                )}

                {/* Fallback for other models awaiting custom canvas */}
                {!['BIO-001', 'BIO-002', 'BIO-003', 'BIO-004', 'BIO-005', 'BIO-006', 'BIO-007', 'BIO-008', 'BIO-009', 'BIO-010'].includes(model.id) && (
                  <Heart3DCanvas
                    hierarchyLevel={hierarchyLevel}
                    viewMode="segmented"
                    selectedStructureId={selectedStructure?.id || null}
                    onSelectStructure={(struct) => setSelectedStructure(struct)}
                    systemOpacity={systemOpacity}
                    explodedAmount={explodedAmount}
                    isolatedStructureId={isolatedStructureId}
                    showLabels={showLabels}
                    hiddenStructureIds={hiddenStructureIds}
                    labels={modelLabels}
                    activeLabelId={activeLabelId}
                    onSelectLabel={(lbl) => setActiveLabelId(lbl?.id || null)}
                    rightPanelOpen={rightPanelOpen}
                  />
                )}
              </Suspense>
            </ModelViewportBoundary>

            {/* -----------------------------------------------------------------
                GLOBAL COMPACT VIEWER CONTROLS DOCK (FLOATING FOR OTHER MODELS)
               ----------------------------------------------------------------- */}
            {model.id !== 'BIO-010' && <CompactViewerControlsDock {...sharedDockProps} />}
          </div>

          {/* Dedicated bottom control bar for BIO-010 so controls never obscure the kidney 3D model */}
          {model.id === 'BIO-010' && (
            <CompactViewerControlsDock dockMode="bar" {...sharedDockProps} />
          )}
        </div>

        {/* ---------------------------------------------------------------------
            RIGHT PANEL: INFORMATION, GEMINI TUTOR, ATTRIBUTION (Overlay drawer below lg)
           --------------------------------------------------------------------- */}
        {rightPanelOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-30 lg:hidden"
              onClick={() => setRightPanelOpen(false)}
              aria-hidden="true"
            />
            <aside className="fixed inset-y-0 right-0 z-40 w-[min(21rem,90vw)] lg:static lg:w-84 lg:z-20 bg-[#080d1a]/95 border-l border-cyan-950/60 backdrop-blur-md flex flex-col shrink-0 shadow-2xl lg:shadow-none">
            {/* Tabs */}
            <div className="p-2 border-b border-slate-800/80 bg-[#0a1022] flex items-center justify-between">
              <div className="flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800">
                <button
                  onClick={() => setRightPanelTab('info')}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 transition-colors ${rightPanelTab === 'info' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                    }`}
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>Structure</span>
                </button>
                <button
                  onClick={() => setRightPanelTab('labels')}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 transition-colors ${rightPanelTab === 'labels' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  data-testid="tab-labels-btn"
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Labels</span>
                </button>
                <button
                  onClick={() => setRightPanelTab('ai')}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 transition-colors ${rightPanelTab === 'ai' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                    }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                  <span>AI Tutor</span>
                </button>
                <button
                  onClick={() => setRightPanelTab('attribution')}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 transition-colors ${rightPanelTab === 'attribution' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                    }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Source</span>
                </button>
              </div>

              <button
                onClick={() => setRightPanelOpen(false)}
                className="text-slate-400 hover:text-slate-200 p-1"
                title="Collapse right panel"
              >
                ✕
              </button>
            </div>

            {/* TAB CONTENT */}
            <div className="flex-1 overflow-y-auto">
              {/* TAB 1: STRUCTURE INFO */}
              {rightPanelTab === 'info' && (
                <div className="p-4 space-y-4">
                  {selectedStructure ? (
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: selectedStructure.color }}
                          />
                          <span className="text-[11px] font-mono text-cyan-400 uppercase font-semibold">
                            {selectedStructure.category}
                          </span>
                        </div>
                        <h2 className="text-base font-bold text-slate-100">{selectedStructure.name}</h2>
                        <p className="text-xs text-slate-400 italic font-serif">
                          {selectedStructure.scientificName}
                        </p>
                      </div>

                      {/* Oxygenation & Circuit Badges */}
                      <div className="flex flex-wrap gap-1.5">
                        {selectedStructure.oxygenation && (
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${selectedStructure.oxygenation === 'oxygenated'
                                ? 'bg-red-950 text-red-300 border border-red-800'
                                : selectedStructure.oxygenation === 'deoxygenated'
                                  ? 'bg-blue-950 text-blue-300 border border-blue-800'
                                  : 'bg-purple-950 text-purple-300 border border-purple-800'
                              }`}
                          >
                            {selectedStructure.oxygenation.toUpperCase()} BLOOD
                          </span>
                        )}
                        {selectedStructure.circulationLoop && (
                          <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                            {selectedStructure.circulationLoop.toUpperCase()} CIRCUIT
                          </span>
                        )}
                      </div>

                      {/* Function Card */}
                      <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-800 space-y-1.5">
                        <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                          <Box className="w-3.5 h-3.5 text-cyan-400" />
                          Physiological Function
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {selectedStructure.function}
                        </p>
                      </div>

                      {/* Anatomy Description */}
                      <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800/80 space-y-1.5">
                        <h3 className="text-xs font-bold text-slate-200">Anatomical Description</h3>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {selectedStructure.description}
                        </p>
                      </div>

                      {/* Clinical / Exam Significance */}
                      <div className="bg-gradient-to-br from-amber-950/40 to-slate-900 rounded-xl p-3 border border-amber-800/40 space-y-1.5">
                        <h3 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Clinical & NEET High-Yield Notes
                        </h3>
                        <p className="text-xs text-amber-100/90 leading-relaxed">
                          {selectedStructure.clinicalNotes}
                        </p>
                      </div>

                      <button
                        onClick={() => setSelectedStructure(null)}
                        className="w-full py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      >
                        Deselect Structure (View Whole Organ)
                      </button>
                    </div>
                  ) : (
                    /* Default Whole Organ Overview */
                    <div className="space-y-4">
                      <div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-950 text-rose-300 border border-rose-800 font-bold">
                          {model.id} · {model.category.toUpperCase()}
                        </span>
                        <h2 className="text-lg font-bold text-slate-100 mt-1">{model.name}</h2>
                        <p className="text-xs text-slate-400 italic">{model.scientificName}</p>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">{model.description}</p>

                      {/* Hierarchy Summary */}
                      {activeHierarchy && (
                        <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-800 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold">
                              Current Level: {activeHierarchy.level}
                            </span>
                            <span className="text-xs font-bold text-slate-200">{activeHierarchy.name}</span>
                          </div>
                          <p className="text-xs text-slate-400 leading-relaxed">{activeHierarchy.summary}</p>

                          <div className="pt-2 border-t border-slate-800/80 space-y-1">
                            <h4 className="text-[11px] font-bold text-slate-300">Key Features:</h4>
                            {activeHierarchy.keyFeatures.map((feat, idx) => (
                              <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-400">
                                <span className="text-cyan-400 shrink-0">•</span>
                                <span>{feat}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-800/40 text-xs text-cyan-200">
                        💡 <strong>Interactive Hint:</strong> Click on any anatomical structure in the {model.name} 3D model, or select from the left sidebar to isolate structures, adjust opacity, or explode components.
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: GLOBAL 3D LABEL MANAGER (ALL MODELS) */}
              {rightPanelTab === 'labels' && (
                <div className="h-full flex flex-col">
                  <GlobalLabelManager
                    model={model}
                    labels={modelLabels}
                    onLabelsChange={handleModelLabelsChange}
                    onResetDefaults={handleResetModelLabels}
                    selectedStructure={selectedStructure}
                    onSelectStructure={setSelectedStructure}
                    activeLabelId={activeLabelId}
                    onSelectLabel={(lbl) => setActiveLabelId(lbl?.id || null)}
                  />
                </div>
              )}

              {/* TAB 2: GEMINI AI TUTOR */}
              {rightPanelTab === 'ai' && (
                <div className="h-full flex flex-col">
                  <ModelAiAssistant
                    modelId={model.id}
                    modelName={model.name}
                    category={model.category}
                    selectedStructure={selectedStructure}
                    hierarchyLevel={hierarchyLevel}
                  />
                </div>
              )}

              {/* TAB 3: SOURCE & ATTRIBUTION */}
              {rightPanelTab === 'attribution' && (
                <div className="p-4 space-y-3 text-xs">
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    Asset Verification & Attribution
                  </h3>

                  <div className="bg-slate-900 rounded-xl p-3 border border-slate-800 space-y-2">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-mono">Original Source</span>
                      <p className="font-semibold text-slate-200">{model.attribution.source}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-mono">Creator / Origin</span>
                      <p className="font-semibold text-slate-200">{model.attribution.creator}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-mono">License</span>
                      <p className="font-semibold text-emerald-400">{model.attribution.license}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-mono">Original URL</span>
                      <a
                        href={model.attribution.originalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-cyan-400 hover:underline break-all block"
                      >
                        {model.attribution.originalUrl}
                      </a>
                    </div>
                  </div>

                  <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800/80 text-slate-400 leading-relaxed text-[11px]">
                    <strong>Curatorial Notes:</strong> {model.attribution.notes}
                  </div>
                </div>
              )}
            </div>
          </aside>
          </>
        )}

        {/* Expand Right Panel Toggle */}
        {!rightPanelOpen && (
          <button
            onClick={() => setRightPanelOpen(true)}
            className="absolute top-4 right-4 z-30 p-2 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500 backdrop-blur-md shadow-lg transition-all"
            title="Open Details & AI Tutor"
          >
            <Info className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
