import React from 'react';
import {
  Info,
  Focus,
  EyeOff,
  GitBranch,
  Activity,
  HeartPulse,
  Zap,
  ArrowRight,
  ShieldCheck,
  Layers,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { useSimulationEngine } from '../engine/SimulationEngineContext';
import { findStructureById } from '../../../data/learningLab/learningLabRegistry';
import type { AnatomicalStructure, BiologicalLevel } from '../../../data/learningLab/learningLabTypes';

interface StructureDetailCardProps {
  structure: AnatomicalStructure;
  onAskAiAboutStructure?: (structure: AnatomicalStructure) => void;
}

export const StructureDetailCard: React.FC<StructureDetailCardProps> = ({
  structure,
  onAskAiAboutStructure
}) => {
  const {
    isolateStructure,
    isolatedStructureId,
    toggleHideStructure,
    selectStructure,
    transitionToLevel
  } = useSimulationEngine();

  const isIsolated = isolatedStructureId === structure.id;

  const levelColor: Record<BiologicalLevel, string> = {
    organ: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    tissue: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    cell: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
    organelle: 'bg-pink-500/15 text-pink-300 border-pink-500/40'
  };

  const levelLabel: Record<BiologicalLevel, string> = {
    organ: 'Organ Level',
    tissue: 'Tissue Level',
    cell: 'Cell Level',
    organelle: 'Organelle Level'
  };

  const currentLevel = structure.biologicalLevel || 'organ';

  return (
    <div className="p-4 space-y-4 text-slate-200">
      {/* Title & Biological Level Header */}
      <div className="border-b border-slate-800/80 pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {/* Biological Level Badge */}
          <span
            className={`text-[10px] font-mono uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${
              levelColor[currentLevel]
            }`}
          >
            {levelLabel[currentLevel]}
          </span>

          <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 border border-slate-700">
            {structure.category}
          </span>

          {structure.oxygenRich !== undefined && (
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${
                structure.oxygenRich
                  ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                  : 'bg-sky-500/10 text-sky-300 border-sky-500/30'
              }`}
            >
              <HeartPulse className="w-3 h-3" />
              <span>{structure.oxygenRich ? 'Oxygen-Rich' : 'Oxygen-Poor'}</span>
            </span>
          )}
        </div>

        <h3 className="text-lg font-extrabold text-white mt-2 flex items-center gap-2">
          <span
            className="w-3.5 h-3.5 rounded-full shrink-0 shadow-md"
            style={{ backgroundColor: structure.color }}
          />
          <span>{structure.name}</span>
        </h3>
        <p className="text-xs font-mono text-cyan-400 italic mt-0.5">
          {structure.scientificName}
        </p>
      </div>

      {/* Level Transition Action Prompts (ORGAN -> TISSUE -> CELL -> ORGANELLE) */}
      {structure.levelTransitions && structure.levelTransitions.length > 0 && (
        <div className="bg-gradient-to-r from-cyan-950/60 via-slate-900 to-indigo-950/60 p-3 rounded-xl border border-cyan-500/40 space-y-2 shadow-lg">
          <div className="text-[10px] font-mono uppercase text-cyan-300 font-bold tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>Interactive Level Exploration</span>
          </div>

          <div className="space-y-1.5">
            {structure.levelTransitions.map((trans, idx) => (
              <button
                key={idx}
                onClick={() => transitionToLevel(trans.targetLevel, trans.targetStructureId)}
                className="w-full text-left p-2 rounded-lg bg-slate-800/90 hover:bg-cyan-600/20 border border-cyan-500/30 hover:border-cyan-400 text-xs font-semibold text-slate-100 transition flex items-center justify-between group shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-700/60">
                    {trans.targetLevel}
                  </span>
                  <span>{trans.label}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-cyan-400 group-hover:translate-x-0.5 transition" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons Toolbar */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => isolateStructure(structure.id)}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 border ${
            isIsolated
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-md'
              : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
          }`}
        >
          <Focus className="w-3.5 h-3.5" />
          <span>{isIsolated ? 'Restore Context' : 'Isolate Model'}</span>
        </button>

        <button
          onClick={() => toggleHideStructure(structure.id)}
          className="py-1.5 px-3 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-rose-300 border border-slate-700 transition flex items-center gap-1.5"
          title="Hide this structure"
        >
          <EyeOff className="w-3.5 h-3.5" />
          <span>Hide</span>
        </button>
      </div>

      {/* Anatomical Location */}
      <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800/80 space-y-1">
        <div className="text-[10px] font-mono uppercase text-slate-400 font-bold tracking-wider flex items-center gap-1.5">
          <Info className="w-3 h-3 text-cyan-400" />
          <span>Anatomical Location</span>
        </div>
        <p className="text-xs leading-relaxed text-slate-300">
          {structure.location}
        </p>
      </div>

      {/* Structural Architecture / Anatomy */}
      <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800/80 space-y-1">
        <div className="text-[10px] font-mono uppercase text-slate-400 font-bold tracking-wider flex items-center gap-1.5">
          <Activity className="w-3 h-3 text-teal-400" />
          <span>Morphology & Architecture</span>
        </div>
        <p className="text-xs leading-relaxed text-slate-300">
          {structure.anatomy}
        </p>
      </div>

      {/* Physiological Function */}
      <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800/80 space-y-1">
        <div className="text-[10px] font-mono uppercase text-slate-400 font-bold tracking-wider flex items-center gap-1.5">
          <ShieldCheck className="w-3 h-3 text-emerald-400" />
          <span>Physiological Function</span>
        </div>
        <p className="text-xs leading-relaxed text-slate-300">
          {structure.functionDescription}
        </p>
      </div>

      {/* Role in Biological System */}
      {(structure.circulationRole || structure.neuralRole) && (
        <div className="bg-gradient-to-r from-slate-900 to-slate-900/80 rounded-xl p-3 border border-cyan-900/50 space-y-1">
          <div className="text-[10px] font-mono uppercase text-cyan-400 font-bold tracking-wider flex items-center gap-1.5">
            {structure.circulationRole ? (
              <HeartPulse className="w-3 h-3 text-rose-400" />
            ) : (
              <Zap className="w-3 h-3 text-cyan-400" />
            )}
            <span>
              {structure.circulationRole ? 'Role in Blood Circulation' : 'Role in Neural Communication'}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-200">
            {structure.circulationRole || structure.neuralRole}
          </p>
        </div>
      )}

      {/* 3D Model Metadata & Scientific Attribution */}
      {structure.modelMetadata && (
        <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800/80 space-y-2">
          <div className="text-[10px] font-mono uppercase text-slate-400 font-bold tracking-wider flex items-center justify-between">
            <span>3D Model Metadata</span>
            {structure.modelMetadata.sourceUrl && (
              <a
                href={structure.modelMetadata.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-[10px] lowercase"
              >
                <span>source link</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            )}
          </div>
          <div className="text-xs space-y-1 text-slate-300">
            <div className="flex justify-between">
              <span className="text-slate-500">Asset:</span>
              <span className="font-medium text-slate-200">{structure.modelMetadata.modelName}</span>
            </div>
            {structure.modelMetadata.creator && (
              <div className="flex justify-between">
                <span className="text-slate-500">Creator:</span>
                <span className="text-slate-300">{structure.modelMetadata.creator}</span>
              </div>
            )}
            {structure.modelMetadata.license && (
              <div className="flex justify-between">
                <span className="text-slate-500">License:</span>
                <span className="text-emerald-300 font-mono text-[10px]">{structure.modelMetadata.license}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Anatomical Connections */}
      {structure.connections && structure.connections.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[10px] font-mono uppercase text-slate-400 font-bold tracking-wider flex items-center gap-1.5">
            <GitBranch className="w-3 h-3 text-cyan-400" />
            <span>Connected Structures</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {structure.connections.map(connId => {
              const connectedObj = findStructureById(connId);
              return (
                <button
                  key={connId}
                  onClick={() => connectedObj && selectStructure(connectedObj)}
                  className="px-2 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-[11px] font-semibold text-slate-300 hover:text-cyan-300 border border-slate-700/80 hover:border-cyan-500/50 transition flex items-center gap-1"
                >
                  <span>{connectedObj ? connectedObj.name : connId}</span>
                  <ArrowRight className="w-3 h-3 text-slate-500" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Ask Gemini Quick Button */}
      {onAskAiAboutStructure && (
        <button
          onClick={() => onAskAiAboutStructure(structure)}
          className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-600/30 to-teal-600/30 hover:from-cyan-600/50 hover:to-teal-600/50 border border-cyan-500/40 text-cyan-200 hover:text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-lg"
        >
          <span>Ask Gemini AI about {structure.name}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
