import React, { useState } from 'react';
import type { CameraView, SceneState, SkinOption, SystemId } from '../../types/anatomy';
import {
  RotateCw,
  Maximize2,
  Minimize2,
  Box,
  Layers,
  User,
  UserCheck,
  RefreshCcw,
  Bone,
  ShieldCheck,
  Microscope,
  SlidersHorizontal
} from 'lucide-react';

interface AnatomyControlsProps {
  sceneState: SceneState;
  onUpdateState: (updater: (prev: SceneState) => SceneState) => void;
  onReset: () => void;
  onIsolate: () => void;
  onRestore: () => void;
  onOpenMicroscopicView?: () => void;
  selectedPartName?: string | null;
}

export const AnatomyControls: React.FC<AnatomyControlsProps> = ({
  sceneState,
  onUpdateState,
  onReset,
  onIsolate,
  onRestore,
  onOpenMicroscopicView,
  selectedPartName
}) => {
  const [mobileAdvancedOpen, setMobileAdvancedOpen] = useState(false);

  const cameraPresets: { id: CameraView; label: string }[] = [
    { id: 'perspective', label: 'Perspective' },
    { id: 'front', label: 'Front' },
    { id: 'back', label: 'Back' },
    { id: 'side-left', label: 'Left Side' },
    { id: 'side-right', label: 'Right Side' },
    { id: 'top', label: 'Top' },
    { id: 'iso', label: 'Isometric' }
  ];

  return (
    <div className="liquid-glass-toolbar rounded-2xl p-2.5 sm:p-3 text-xs text-slate-200 shadow-2xl flex flex-col gap-2.5 select-none border border-white/[0.09]">
      {/* Row 1: Main Model & Camera Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-2.5">
        <div className="flex flex-wrap items-center gap-1 bg-[#0A1220] p-1 rounded-xl border border-white/[0.08]">
          <span className="text-[11px] text-[#71839A] px-1 font-mono uppercase">Model:</span>
          <button
            onClick={() => onUpdateState(prev => ({ ...prev, reproductiveSex: 'male' }))}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              sceneState.reproductiveSex === 'male'
                ? 'bg-[#20D5C2] text-[#070B14] font-bold shadow-sm'
                : 'text-[#A5B4C7] hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" /> Male (Adult)
          </button>
          <button
            type="button"
            onClick={() => onUpdateState(prev => ({ ...prev, reproductiveSex: 'female' }))}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              sceneState.reproductiveSex === 'female'
                ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 font-bold shadow-sm'
                : 'bg-[#070B14]/70 text-[#71839A] hover:text-slate-200 border border-white/[0.06]'
            }`}
            title="Female model added soon"
          >
            <UserCheck className="w-3.5 h-3.5 text-amber-400/80" />
            <span>Female Model</span>
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
              Added Soon
            </span>
          </button>
        </div>

        {/* Quick View Utilities */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 scrollbar-none">
          <button
            onClick={() => {
              onUpdateState(prev => ({
                ...prev,
                cameraView: 'front',
                isolatedPartId: null,
                selectedPartId: null,
                cameraResetTrigger: (prev.cameraResetTrigger || 0) + 1
              }));
            }}
            className="px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition bg-[#101B2B] hover:bg-[#152337] text-white border border-white/[0.08] hover:border-white/[0.14] whitespace-nowrap cursor-pointer"
            title="Return to Full Body View (Framed head-to-feet)"
          >
            <User className="w-3.5 h-3.5 text-[#20D5C2]" />
            <span>Full Body</span>
          </button>

          <select
            value={sceneState.cameraView}
            onChange={e => onUpdateState(prev => ({ ...prev, cameraView: e.target.value as CameraView, cameraResetTrigger: (prev.cameraResetTrigger || 0) + 1 }))}
            className="bg-[#0A1220] border border-white/[0.08] rounded-lg px-2 py-1 text-xs text-slate-300 focus:outline-none focus:border-[#20D5C2] whitespace-nowrap cursor-pointer"
            title="Camera Perspective / Orientation"
          >
            {cameraPresets.map(preset => (
              <option key={preset.id} value={preset.id} className="bg-[#070B14] text-white">
                {preset.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => onUpdateState(prev => ({ ...prev, autoRotate: !prev.autoRotate }))}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
              sceneState.autoRotate
                ? 'bg-[#20D5C2]/15 text-[#20D5C2] border border-[#20D5C2]/30'
                : 'bg-[#101B2B] text-[#A5B4C7] hover:text-white border border-white/[0.08]'
            }`}
            title="Auto Rotate 3D Model"
          >
            <RotateCw className={`w-3.5 h-3.5 ${sceneState.autoRotate ? 'animate-spin' : ''}`} />
            <span>Rotate</span>
          </button>

          <button
            onClick={() => {
              onUpdateState(prev => {
                const nextActive = !prev.showFitDiagnostics;
                return {
                  ...prev,
                  showFitDiagnostics: nextActive,
                  visibleSystems: nextActive
                    ? ['integumentary', 'skeletal', 'muscular', 'connective', 'mammary']
                    : prev.visibleSystems,
                  opacity: nextActive ? 0.35 : 1.0,
                  explode: 0
                };
              });
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition border whitespace-nowrap cursor-pointer ${
              sceneState.showFitDiagnostics
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-[#101B2B] text-[#A5B4C7] border-white/[0.08] hover:text-white'
            }`}
            title="Objective Fit Diagnostics"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Fit {sceneState.showFitDiagnostics ? 'ON' : 'OFF'}</span>
          </button>

          {onOpenMicroscopicView && (
            <button
              onClick={onOpenMicroscopicView}
              className="px-2.5 py-1 bg-[#101B2B] hover:bg-[#152337] text-indigo-300 border border-white/[0.08] rounded-lg text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
              title="Open Cellular & Histological Microscopic Explorer"
            >
              <Microscope className="w-3.5 h-3.5 text-indigo-400" /> Microscopic
            </button>
          )}

          {selectedPartName && !sceneState.isolatedPartId && (
            <button
              onClick={onIsolate}
              className="px-2.5 py-1 bg-[#101B2B] text-[#20D5C2] border border-white/[0.08] hover:bg-[#152337] rounded-lg text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
              title={`Isolate ${selectedPartName}`}
            >
              <Maximize2 className="w-3.5 h-3.5" /> Isolate
            </button>
          )}

          {(sceneState.isolatedPartId || sceneState.hiddenPartIds.size > 0) && (
            <button
              onClick={onRestore}
              className="px-2.5 py-1 bg-[#101B2B] text-[#20D5C2] border border-white/[0.08] hover:bg-[#152337] rounded-lg text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" /> Restore
            </button>
          )}

          <button
            onClick={onReset}
            className="p-1.5 bg-[#101B2B] hover:bg-[#152337] text-[#A5B4C7] hover:text-white border border-white/[0.08] rounded-lg transition cursor-pointer"
            title="Reset Camera & View"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileAdvancedOpen(prev => !prev)}
            className={`sm:hidden px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 transition border whitespace-nowrap cursor-pointer ${
              mobileAdvancedOpen
                ? 'bg-[#20D5C2]/15 text-[#20D5C2] border-[#20D5C2]/30'
                : 'bg-[#101B2B] text-[#A5B4C7] hover:text-white border-white/[0.08]'
            }`}
            aria-expanded={mobileAdvancedOpen}
            title="Toggle Sliders & Layers"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Layers</span>
          </button>
        </div>
      </div>

      {/* Row 2: Sliders & Quick Toggles */}
      <div className={`${mobileAdvancedOpen ? 'grid' : 'hidden sm:grid'} grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-2 border-t border-white/[0.08]`}>
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1 text-[#A5B4C7] font-medium">
              <Box className="w-3.5 h-3.5 text-[#20D5C2]" /> Exploded View
            </span>
            <span className="font-mono text-white tabular-nums">{Math.round(sceneState.explode * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={sceneState.explode}
            onChange={e => {
              const val = parseFloat(e.target.value);
              onUpdateState(prev => ({ ...prev, explode: val }));
            }}
            className="w-full accent-[#20D5C2] bg-[#0A1220] h-1.5 rounded-lg cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1 text-[#A5B4C7] font-medium">
              <Layers className="w-3.5 h-3.5 text-[#20D5C2]" /> Skin Opacity
            </span>
            <span className="font-mono text-white tabular-nums">{Math.round(sceneState.opacity * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={sceneState.opacity}
            onChange={e => {
              const val = parseFloat(e.target.value);
              onUpdateState(prev => {
                let nextOption: SkinOption = prev.skinOption || 'transparent';
                let nextSystems = [...prev.visibleSystems];
                if (val <= 0.001) {
                  nextOption = 'removed';
                  nextSystems = nextSystems.filter(s => s !== 'integumentary');
                } else if (val >= 0.99) {
                  nextOption = 'normal';
                  if (!nextSystems.includes('integumentary')) nextSystems.push('integumentary');
                } else {
                  nextOption = 'transparent';
                  if (!nextSystems.includes('integumentary')) nextSystems.push('integumentary');
                }
                return { ...prev, opacity: val, skinOption: nextOption, visibleSystems: nextSystems };
              });
            }}
            className="w-full accent-[#20D5C2] bg-[#0A1220] h-1.5 rounded-lg cursor-pointer"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0">
          <button
            onClick={() => {
              onUpdateState(prev => {
                const hasSkel = prev.visibleSystems.includes('skeletal');
                const nextSystems: SystemId[] = hasSkel
                  ? prev.visibleSystems.filter(s => s !== 'skeletal' && s !== 'connective')
                  : [...prev.visibleSystems, 'skeletal', 'connective'];
                return { ...prev, visibleSystems: nextSystems };
              });
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition border cursor-pointer ${
              sceneState.visibleSystems.includes('skeletal')
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                : 'bg-[#101B2B] text-[#A5B4C7] hover:text-white border-white/[0.08]'
            }`}
            title="Toggle Skeleton Framework Visibility"
          >
            <Bone className="w-3.5 h-3.5" />
            <span>Skeleton {sceneState.visibleSystems.includes('skeletal') ? 'ON' : 'OFF'}</span>
          </button>

          <button
            onClick={() => onUpdateState(prev => ({ ...prev, wireframe: !prev.wireframe }))}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition border cursor-pointer ${
              sceneState.wireframe
                ? 'bg-[#20D5C2]/20 text-[#20D5C2] border-[#20D5C2]/30'
                : 'bg-[#101B2B] text-[#A5B4C7] hover:text-white border-white/[0.08]'
            }`}
            title="Toggle Mesh Wireframe Rendering"
          >
            <Box className="w-3.5 h-3.5" />
            <span>Wireframe {sceneState.wireframe ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
