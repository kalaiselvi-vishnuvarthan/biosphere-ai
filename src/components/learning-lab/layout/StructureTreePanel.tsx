import React, { useState, useMemo } from 'react';
import {
  Search,
  Eye,
  EyeOff,
  Focus,
  Layers,
  X,
  ChevronRight,
  Zap
} from 'lucide-react';
import { useSimulationEngine } from '../engine/SimulationEngineContext';
import type { AnatomicalStructure, BiologicalLevel } from '../../../data/learningLab/learningLabTypes';

interface StructureTreePanelProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const StructureTreePanel: React.FC<StructureTreePanelProps> = ({
  isOpen,
  onToggle
}) => {
  const {
    activeModule,
    activeLevel,
    structures,
    selectedStructure,
    isolatedStructureId,
    hiddenStructureIds,
    selectStructure,
    isolateStructure,
    toggleHideStructure,
    transitionToLevel
  } = useSimulationEngine();

  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | BiologicalLevel>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Distinct categories
  const categories = useMemo(() => {
    const cats = Array.from(new Set(structures.map(s => s.category)));
    return ['All', ...cats];
  }, [structures]);

  // Filtered structures by search, category, and biological level
  const filteredStructures = useMemo(() => {
    return structures.filter(s => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.scientificName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCat =
        selectedCategory === 'All' || s.category === selectedCategory;

      const structLevel = s.biologicalLevel || 'organ';
      const matchesLevel =
        levelFilter === 'all' || structLevel === levelFilter;

      return matchesSearch && matchesCat && matchesLevel;
    });
  }, [structures, searchQuery, selectedCategory, levelFilter]);

  // Group by category
  const groupedByCategory = useMemo(() => {
    const map = new Map<string, AnatomicalStructure[]>();
    for (const s of filteredStructures) {
      if (!map.has(s.category)) {
        map.set(s.category, []);
      }
      map.get(s.category)!.push(s);
    }
    return map;
  }, [filteredStructures]);

  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="absolute top-16 left-3 z-20 p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-cyan-900/50 text-cyan-400 shadow-xl backdrop-blur-md transition flex items-center gap-2 group"
        title="Open Anatomical Structure Tree"
      >
        <Layers className="w-4 h-4 group-hover:scale-110 transition-transform" />
        <span className="text-xs font-bold text-white hidden sm:inline">Structures</span>
      </button>
    );
  }

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-30 lg:hidden"
        onClick={onToggle}
        aria-hidden="true"
      />
      <aside className="fixed inset-y-0 left-0 z-40 w-[min(20rem,88vw)] lg:static lg:w-72 xl:w-80 lg:z-20 h-full lg:h-[calc(100vh-3.5rem)] bg-[#070b16]/95 border-r border-cyan-950/70 flex flex-col backdrop-blur-md shrink-0 shadow-2xl">
      {/* Panel Header */}
      <div className="p-3.5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
            Structure Tree
          </h3>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-slate-800 text-cyan-300 border border-slate-700">
            {filteredStructures.length}
          </span>
        </div>

        <button
          onClick={onToggle}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          title="Collapse Panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Biological Level Quick Filter Tabs */}
      <div className="p-2 border-b border-slate-800/60 flex items-center gap-1 bg-slate-950/50 text-[10px] font-mono">
        <button
          onClick={() => setLevelFilter('all')}
          className={`flex-1 py-1 rounded text-center font-bold uppercase transition ${
            levelFilter === 'all'
              ? 'bg-slate-800 text-white border border-slate-600'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          All
        </button>
        {(['organ', 'tissue', 'cell'] as BiologicalLevel[]).map(lvl => {
          const isCurrentActive = activeLevel === lvl;
          return (
            <button
              key={lvl}
              onClick={() => {
                setLevelFilter(lvl);
                transitionToLevel(lvl);
              }}
              className={`flex-1 py-1 rounded text-center font-bold uppercase transition ${
                isCurrentActive || levelFilter === lvl
                  ? 'bg-cyan-600 text-white shadow-sm ring-1 ring-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {lvl}
            </button>
          );
        })}
      </div>

      {/* Dedicated CELL LEVEL -> NEURON Direct Navigation Option */}
      {activeModule === 'nervous' && (
        <div className="p-2 border-b border-cyan-900/40 bg-cyan-950/30">
          <button
            onClick={() => {
              setLevelFilter('cell');
              transitionToLevel('cell', 'neuron-nih');
            }}
            className="w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-950/50 flex items-center justify-center gap-2 transition group"
            title="Load authentic 3D NIH neuron and synaptic structures"
          >
            <Zap className="w-3.5 h-3.5 text-cyan-200 group-hover:scale-110 transition-transform" />
            <span>CELL LEVEL → NEURON</span>
          </button>
        </div>
      )}

      {/* Search Input */}
      <div className="p-3 border-b border-slate-800/60">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search organs, tissues, cells..."
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-lg pl-8 pr-7 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold whitespace-nowrap transition border ${
                selectedCategory === cat
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50'
                  : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Hierarchical Structure List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-3">
        {Array.from(groupedByCategory.entries()).map(([category, items]) => (
          <div key={category} className="space-y-1">
            <div className="px-2 py-1 text-[10px] font-mono uppercase text-slate-400 font-bold tracking-wider flex items-center justify-between">
              <span>{category}</span>
              <span className="text-slate-500">{items.length}</span>
            </div>

            <div className="space-y-0.5">
              {items.map(structure => {
                const isSelected = selectedStructure?.id === structure.id;
                const isIsolated = isolatedStructureId === structure.id;
                const isHidden = hiddenStructureIds.has(structure.id);
                const sLevel = structure.biologicalLevel || 'organ';

                return (
                  <div
                    key={structure.id}
                    className={`group rounded-lg p-2 transition flex items-center justify-between gap-2 border ${
                      isSelected
                        ? 'bg-gradient-to-r from-cyan-950/90 to-slate-900 border-cyan-400/60 shadow-lg text-white'
                        : isIsolated
                        ? 'bg-amber-950/30 border-amber-500/40 text-amber-200'
                        : isHidden
                        ? 'opacity-40 bg-slate-950/40 border-slate-900 text-slate-500'
                        : 'bg-slate-900/40 hover:bg-slate-800/60 border-slate-800/40 text-slate-300'
                    }`}
                  >
                    {/* Structure Info Click */}
                    <button
                      onClick={() => selectStructure(structure)}
                      className="flex-1 text-left flex items-center gap-2 truncate"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                        style={{ backgroundColor: structure.color }}
                      />
                      <div className="truncate">
                        <div className="text-xs font-bold leading-tight truncate flex items-center gap-1.5">
                          <span>{structure.name}</span>
                          <span className="text-[9px] font-mono uppercase px-1 py-0.2 rounded bg-slate-800/80 text-cyan-300 shrink-0">
                            {sLevel}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 truncate">
                          {structure.scientificName}
                        </div>
                      </div>
                    </button>

                    {/* Action Controls */}
                    <div className="flex items-center gap-1 shrink-0 opacity-80 group-hover:opacity-100 transition">
                      {/* Level Transition Drill-down shortcut if available */}
                      {structure.levelTransitions && structure.levelTransitions.length > 0 && (
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            const first = structure.levelTransitions![0];
                            transitionToLevel(first.targetLevel, first.targetStructureId);
                          }}
                          className="p-1 rounded text-cyan-400 hover:text-white hover:bg-cyan-900/40 transition"
                          title={`Drill down to ${structure.levelTransitions[0].targetLevel}`}
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Isolate Button */}
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          isolateStructure(structure.id);
                        }}
                        className={`p-1 rounded hover:bg-slate-800 transition ${
                          isIsolated ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-cyan-300'
                        }`}
                        title={isIsolated ? 'Cancel Isolation' : 'Isolate Structure'}
                      >
                        <Focus className="w-3.5 h-3.5" />
                      </button>

                      {/* Hide/Show Button */}
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          toggleHideStructure(structure.id);
                        }}
                        className={`p-1 rounded hover:bg-slate-800 transition ${
                          isHidden ? 'text-rose-400' : 'text-slate-400 hover:text-white'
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
          </div>
        ))}

        {filteredStructures.length === 0 && (
          <div className="text-center py-8 text-xs text-slate-500 font-mono">
            No structures found matching "{searchQuery}"
          </div>
        )}
      </div>
    </aside>
    </>
  );
};
