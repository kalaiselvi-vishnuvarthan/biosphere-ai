import React, { useState } from 'react';
import type { AtlasData, Part, SceneState, SkinOption, SystemId } from '../../types/anatomy';
import { ANATOMY_SYSTEMS } from '../../data/anatomySystems';
import { Anatomy3DCanvas } from './Anatomy3DCanvas';
import { AnatomyControls } from './AnatomyControls';
import { AnatomySidebar } from './AnatomySidebar';
import { OrganDetailCard } from './OrganDetailCard';
import { MicroscopicAnatomyModal } from './MicroscopicAnatomyModal';
import { PanelRightClose, PanelRightOpen, X } from 'lucide-react';

interface AnatomyViewerProps {
  onAskAiTutor: (prompt: string) => void;
  onOpenLesson?: (topicId: string) => void;
}

export const AnatomyViewer: React.FC<AnatomyViewerProps> = ({
  onAskAiTutor,
  onOpenLesson
}) => {
  const [atlas, setAtlas] = useState<AtlasData | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 1024
  );
  const [selectedPart, setSelectedPart] = useState<Part | null>(null);
  const [microscopicModalOpen, setMicroscopicModalOpen] = useState(false);
  const [activeMicroscopicSpecimenId, setActiveMicroscopicSpecimenId] = useState<string | undefined>(undefined);

  const defaultVisibleSystems = ANATOMY_SYSTEMS.map(s => s.id);

  const [sceneState, setSceneState] = useState<SceneState>({
    explode: 0,
    opacity: 1.0,
    skinOption: 'normal',
    visibleSystems: defaultVisibleSystems,
    hiddenPartIds: new Set<string>(),
    selectedPartId: null,
    isolatedPartId: null,
    cameraView: 'perspective',
    autoRotate: false,
    wireframe: false,
    reproductiveSex: 'male'
  });

  const handleAtlasLoaded = (newAtlas: AtlasData) => {
    setAtlas(newAtlas);
    // Validate if currently selected part exists in the newly loaded atlas
    if (selectedPart) {
      const exists = newAtlas.parts.some(p => p.id === selectedPart.id);
      if (!exists) {
        setSelectedPart(null);
        setSceneState(prev => ({
          ...prev,
          selectedPartId: null,
          isolatedPartId: null,
          hiddenPartIds: new Set<string>()
        }));
      }
    }
  };

  const handleSelectPart = (part: Part | null) => {
    setSelectedPart(part);
    setSceneState(prev => ({
      ...prev,
      selectedPartId: part ? part.id : null
    }));
  };

  const handleToggleSystem = (systemId: SystemId) => {
    setSceneState(prev => {
      const systemsToToggle =
        systemId === 'cardiac'
          ? (['cardiac', 'arterial', 'venous'] as SystemId[])
          : systemId === 'nervous'
          ? (['nervous', 'sensory'] as SystemId[])
          : [systemId];

      const allPresent = systemsToToggle.every(s => prev.visibleSystems.includes(s));
      let nextSystems: SystemId[];

      if (allPresent) {
        nextSystems = prev.visibleSystems.filter(s => !systemsToToggle.includes(s));
      } else {
        const set = new Set(prev.visibleSystems);
        systemsToToggle.forEach(s => set.add(s));
        nextSystems = Array.from(set);
      }

      return { ...prev, visibleSystems: nextSystems };
    });
  };

  const handleSelectSkinOption = (option: SkinOption) => {
    setSceneState(prev => {
      let nextOpacity = prev.opacity;
      if (option === 'transparent') {
        nextOpacity = prev.opacity < 0.99 && prev.opacity > 0.05 ? prev.opacity : 0.40;
      } else if (option === 'normal') {
        nextOpacity = 1.0;
      }
      return {
        ...prev,
        skinOption: option,
        opacity: nextOpacity
      };
    });
  };

  const handleToggleVisceralGroup = () => {
    const visceralIds: SystemId[] = [
      'cardiac',
      'respiratory',
      'digestive',
      'urinary',
      'reproductive',
      'endocrine'
    ];
    setSceneState(prev => {
      const allActive = visceralIds.every(s => prev.visibleSystems.includes(s));
      let nextSystems: SystemId[];
      if (allActive) {
        nextSystems = prev.visibleSystems.filter(s => !visceralIds.includes(s));
      } else {
        const set = new Set(prev.visibleSystems);
        visceralIds.forEach(s => set.add(s));
        nextSystems = Array.from(set);
      }
      return { ...prev, visibleSystems: nextSystems };
    });
  };

  const handleTogglePartVisibility = (partId: string) => {
    setSceneState(prev => {
      const nextHidden = new Set(prev.hiddenPartIds);
      if (nextHidden.has(partId)) {
        nextHidden.delete(partId);
      } else {
        nextHidden.add(partId);
      }
      return { ...prev, hiddenPartIds: nextHidden };
    });
  };

  const handleReset = () => {
    setSceneState(prev => ({
      ...prev,
      explode: 0,
      opacity: 1.0,
      isolatedPartId: null,
      selectedPartId: null,
      hiddenPartIds: new Set<string>(),
      cameraView: 'perspective',
      autoRotate: false,
      wireframe: false,
      visibleSystems: defaultVisibleSystems
    }));
    setSelectedPart(null);
  };

  const handleIsolate = () => {
    if (selectedPart) {
      setSceneState(prev => ({
        ...prev,
        isolatedPartId: selectedPart.id
      }));
    }
  };

  const handleRestore = () => {
    setSceneState(prev => ({
      ...prev,
      isolatedPartId: null,
      hiddenPartIds: new Set<string>(),
      visibleSystems: defaultVisibleSystems
    }));
  };

  const handleUpdateState = (updater: (prev: SceneState) => SceneState) => {
    setSceneState(prev => {
      const next = updater(prev);
      if (next.selectedPartId === null) {
        setSelectedPart(null);
      }
      if (selectedPart && !next.visibleSystems.includes(selectedPart.system)) {
        setSelectedPart(null);
        next.selectedPartId = null;
      }
      if (next.reproductiveSex !== prev.reproductiveSex) {
        setSelectedPart(null);
        setAtlas(null);
        return {
          ...next,
          selectedPartId: null,
          isolatedPartId: null,
          hiddenPartIds: new Set<string>()
        };
      }
      return next;
    });
  };

  return (
    <div className="flex flex-col h-viewport-anatomy gap-2 sm:gap-3 p-2 sm:p-4 bg-[#070a12] text-slate-100 overflow-hidden">
      {/* Top Controls Toolbar */}
      <AnatomyControls
        sceneState={sceneState}
        onUpdateState={handleUpdateState}
        onReset={handleReset}
        onIsolate={handleIsolate}
        onRestore={handleRestore}
        onOpenMicroscopicView={() => {
          setActiveMicroscopicSpecimenId(undefined);
          setMicroscopicModalOpen(true);
        }}
        selectedPartName={selectedPart?.name}
      />

      {/* Main Content Workspace: Canvas + Sidebar + Detail Modal */}
      <div className="flex-1 flex gap-3 relative overflow-hidden">
        {/* 3D Canvas Area */}
        <div className="flex-1 relative rounded-xl overflow-hidden shadow-2xl border border-cyan-900/40">
          <Anatomy3DCanvas
            sceneState={sceneState}
            onSelectPart={handleSelectPart}
            onAtlasLoaded={handleAtlasLoaded}
          />

          {/* Toggle Sidebar Floating Button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="absolute top-4 right-4 z-20 p-2 bg-slate-900/80 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 rounded-lg shadow-lg backdrop-blur-md transition flex items-center gap-1.5 text-xs font-semibold"
            title={sidebarOpen ? 'Hide Structure List' : 'Show Structure List'}
          >
            {sidebarOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
            <span className="hidden sm:inline">{sidebarOpen ? 'Hide Panel' : 'Anatomy Panel'}</span>
          </button>

          {/* Selected Organ Popover Card */}
          {selectedPart && (
            <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:bottom-4 sm:left-4 z-20">
              <OrganDetailCard
                part={selectedPart}
                onClose={() => handleSelectPart(null)}
                onAskAiTutor={onAskAiTutor}
                onOpenLesson={onOpenLesson}
                onOpenMicroscopicView={specimenId => {
                  setActiveMicroscopicSpecimenId(specimenId);
                  setMicroscopicModalOpen(true);
                }}
              />
            </div>
          )}
        </div>

        {/* Collapsible Sidebar (Mobile slide-over drawer below lg, inline sidebar on lg+) */}
        {sidebarOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-30 lg:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <div className="fixed inset-y-0 right-0 z-40 w-[min(20rem,88vw)] h-full p-2 pt-16 bg-[#070a12]/95 border-l border-white/[0.08] lg:static lg:z-auto lg:w-80 lg:p-0 lg:bg-transparent lg:border-l-0 shrink-0 flex flex-col transition-all duration-300">
              <div className="flex items-center justify-between pb-2 mb-1 border-b border-white/[0.08] lg:hidden">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Systems & Structures
                </span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 rounded-lg bg-[#0A1220] text-slate-300 hover:text-white border border-white/[0.08]"
                  aria-label="Close Anatomy Panel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0">
                <AnatomySidebar
                  atlas={atlas}
                  visibleSystems={sceneState.visibleSystems}
                  hiddenPartIds={sceneState.hiddenPartIds}
                  selectedPartId={sceneState.selectedPartId}
                  skinOption={sceneState.skinOption}
                  skinOpacity={sceneState.opacity}
                  onSelectSkinOption={handleSelectSkinOption}
                  onToggleSystem={handleToggleSystem}
                  onTogglePartVisibility={handleTogglePartVisibility}
                  onSelectPart={handleSelectPart}
                  onSelectAllSystems={() =>
                    setSceneState(prev => ({
                      ...prev,
                      visibleSystems: defaultVisibleSystems
                    }))
                  }
                  onDeselectAllSystems={() =>
                    setSceneState(prev => ({
                      ...prev,
                      visibleSystems: []
                    }))
                  }
                  onToggleVisceralGroup={handleToggleVisceralGroup}
                />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Separate Microscopic Histology & Cellular Anatomy Modal */}
      {microscopicModalOpen && (
        <MicroscopicAnatomyModal
          initialSpecimenId={activeMicroscopicSpecimenId}
          onClose={() => setMicroscopicModalOpen(false)}
          onAskAiTutor={onAskAiTutor}
        />
      )}
    </div>
  );
};
