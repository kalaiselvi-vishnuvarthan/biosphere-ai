import React, { useState, useMemo } from 'react';
import type { AtlasData, Part, SkinOption, SystemId } from '../../types/anatomy';
import { ANATOMY_SYSTEMS } from '../../data/anatomySystems';
import {
  Search,
  Eye,
  EyeOff,
  CheckSquare,
  Square,
  Filter,
  ChevronRight,
  User,
  Layers,
  Heart
} from 'lucide-react';

interface AnatomySidebarProps {
  atlas: AtlasData | null;
  visibleSystems: SystemId[];
  hiddenPartIds: Set<string>;
  selectedPartId: string | null;
  skinOption?: SkinOption;
  skinOpacity?: number;
  onSelectSkinOption?: (option: SkinOption) => void;
  onToggleSystem: (systemId: SystemId) => void;
  onTogglePartVisibility: (partId: string) => void;
  onSelectPart: (part: Part) => void;
  onSelectAllSystems: () => void;
  onDeselectAllSystems: () => void;
  onToggleVisceralGroup?: () => void;
}

const VISIBLE_STRUCTURES_STEP = 80;

export const AnatomySidebar: React.FC<AnatomySidebarProps> = ({
  atlas,
  visibleSystems,
  hiddenPartIds,
  selectedPartId,
  skinOption = 'normal',
  skinOpacity = 1.0,
  onSelectSkinOption,
  onToggleSystem,
  onTogglePartVisibility,
  onSelectPart,
  onSelectAllSystems,
  onDeselectAllSystems,
  onToggleVisceralGroup
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'systems' | 'structures'>('systems');
  const [selectedSystemFilter, setSelectedSystemFilter] = useState<SystemId | 'all'>('all');
  const [visibleStructureCount, setVisibleStructureCount] = useState(VISIBLE_STRUCTURES_STEP);

  // Compute active skin option state (fully two-way synchronized with top slider)
  const effectiveSkinOption: SkinOption = skinOption ?? (
    skinOpacity <= 0.001
      ? 'removed'
      : skinOpacity < 0.99
        ? 'transparent'
        : 'normal'
  );

  // Visceral organs group
  const visceralSystemIds: SystemId[] = [
    'cardiac',
    'respiratory',
    'digestive',
    'urinary',
    'reproductive',
    'endocrine'
  ];
  const areAllVisceraActive = visceralSystemIds.every(s => visibleSystems.includes(s));

  // Single-pass memoized part counts per system (avoids repeated 2,800+ scans per render)
  const systemPartCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    if (!atlas) return counts;
    for (const part of atlas.parts) {
      counts[part.system] = (counts[part.system] || 0) + 1;
      if (part.system === 'arterial' || part.system === 'venous') {
        counts.cardiac = (counts.cardiac || 0) + 1;
      }
    }
    return counts;
  }, [atlas]);

  // Filter parts by search query and system
  const filteredParts = useMemo(() => {
    if (!atlas) return [];
    const q = searchQuery.toLowerCase().trim();
    return atlas.parts.filter(part => {
      const matchesSearch =
        q === '' ||
        part.name.toLowerCase().includes(q) ||
        part.id.toLowerCase().includes(q) ||
        part.conceptId.toLowerCase().includes(q);
      const matchesSystem =
        selectedSystemFilter === 'all' ||
        part.system === selectedSystemFilter ||
        (selectedSystemFilter === 'reproductive' && part.system.startsWith('reproductive'));
      return matchesSearch && matchesSystem;
    });
  }, [atlas, searchQuery, selectedSystemFilter]);

  const visibleParts = useMemo(
    () => filteredParts.slice(0, visibleStructureCount),
    [filteredParts, visibleStructureCount]
  );

  return (
    <div className="w-full h-full surface-solid-secondary border border-white/[0.08] rounded-2xl flex flex-col overflow-hidden text-slate-200 shadow-2xl select-none">
      {/* Header Navigation Tabs */}
      <div className="flex items-center border-b border-white/[0.08] bg-[#070B14] p-1.5 gap-1.5">
        <button
          onClick={() => setActiveTab('systems')}
          className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${activeTab === 'systems'
              ? 'bg-[#101B2B] text-white border border-white/[0.10]'
              : 'text-[#71839A] hover:text-white'
            }`}
        >
          <Filter className="w-3.5 h-3.5 text-[#20D5C2]" />
          <span>Body Systems</span>
        </button>
        <button
          onClick={() => setActiveTab('structures')}
          className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${activeTab === 'structures'
              ? 'bg-[#101B2B] text-white border border-white/[0.10]'
              : 'text-[#71839A] hover:text-white'
            }`}
        >
          <Search className="w-3.5 h-3.5 text-[#20D5C2]" />
          <span>Structures ({atlas?.parts.length || 0})</span>
        </button>
      </div>

      {/* Search Input Bar */}
      <div className="p-2.5 border-b border-white/[0.08] bg-[#0A1220]">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#71839A] absolute left-2.5 top-2.5" />
          <input
            type="text"
            placeholder="Search organ or bone (e.g. Heart, Femur)..."
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setVisibleStructureCount(VISIBLE_STRUCTURES_STEP);
            }}
            className="w-full bg-[#070B14] border border-white/[0.08] focus:border-[#20D5C2] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-[#71839A] focus:outline-none"
          />
        </div>
      </div>

      {/* Body Systems Tab Content */}
      {activeTab === 'systems' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Consolidated Skin Layer / Outer Body Control */}
          <div className="p-3 bg-[#070B14] border-b border-white/[0.08] flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-mono font-semibold text-[#A5B4C7] uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#20D5C2]" /> Skin Layer
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#101B2B] border border-white/[0.06] font-mono text-white tabular-nums">
                {effectiveSkinOption === 'removed'
                  ? 'Hidden'
                  : `${Math.round(skinOpacity * 100)}% Opacity`}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => onSelectSkinOption?.('normal')}
                className={`py-1.5 px-1.5 rounded-lg text-xs font-medium flex flex-col items-center justify-center gap-1 transition border cursor-pointer ${effectiveSkinOption === 'normal'
                    ? 'bg-amber-500/15 text-amber-200 border-amber-500/30'
                    : 'bg-[#101B2B] text-[#A5B4C7] hover:text-white border-white/[0.06]'
                  }`}
                title="Normal Body: 100% Opaque Skin"
              >
                <User className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[10.5px] whitespace-nowrap">Normal</span>
              </button>

              <button
                onClick={() => onSelectSkinOption?.('transparent')}
                className={`py-1.5 px-1.5 rounded-lg text-xs font-medium flex flex-col items-center justify-center gap-1 transition border cursor-pointer ${effectiveSkinOption === 'transparent'
                    ? 'bg-[#20D5C2]/15 text-[#20D5C2] border-[#20D5C2]/30'
                    : 'bg-[#101B2B] text-[#A5B4C7] hover:text-white border-white/[0.06]'
                  }`}
                title="Transparent Skin: Translucent 3D skin revealing internal systems"
              >
                <Eye className="w-3.5 h-3.5 text-[#20D5C2]" />
                <span className="text-[10.5px] whitespace-nowrap">Transparent</span>
              </button>

              <button
                onClick={() => onSelectSkinOption?.('removed')}
                className={`py-1.5 px-1.5 rounded-lg text-xs font-medium flex flex-col items-center justify-center gap-1 transition border cursor-pointer ${effectiveSkinOption === 'removed'
                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                    : 'bg-[#101B2B] text-[#A5B4C7] hover:text-white border-white/[0.06]'
                  }`}
                title="Remove Skin: Completely hides outer skin mesh"
              >
                <Layers className="w-3.5 h-3.5 text-rose-400" />
                <span className="text-[10.5px] whitespace-nowrap">Remove</span>
              </button>
            </div>
          </div>

          {/* Visibility Actions Bar: Select All, Organs, Hide All */}
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/[0.08] text-xs text-[#71839A] bg-[#0A1220]">
            <span className="font-mono text-[10px] uppercase text-[#71839A]">Systems:</span>
            <div className="flex items-center gap-2">
              <button
                onClick={onSelectAllSystems}
                className="text-[#20D5C2] hover:underline text-[11px] font-medium cursor-pointer"
                title="Show all anatomical systems"
              >
                All
              </button>
              {onToggleVisceralGroup && (
                <button
                  onClick={onToggleVisceralGroup}
                  className={`text-[11px] font-medium flex items-center gap-1 px-1.5 py-0.5 rounded border transition cursor-pointer ${areAllVisceraActive
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                      : 'text-[#A5B4C7] hover:text-rose-300 border-white/[0.08]'
                    }`}
                  title="Quick toggle for all internal visceral organs"
                >
                  <Heart className="w-3 h-3 text-rose-400" /> Organs
                </button>
              )}
              <button
                onClick={onDeselectAllSystems}
                className="text-[#71839A] hover:text-slate-300 text-[11px] cursor-pointer"
                title="Hide all systems"
              >
                Hide
              </button>
            </div>
          </div>

          {/* Scrollable Anatomical Systems List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {ANATOMY_SYSTEMS.filter(sys => {
              if (sys.id === 'arterial' || sys.id === 'venous') return false;
              return (systemPartCounts[sys.id] || 0) > 0;
            }).map(sys => {
              const isSkinSystem = sys.id === 'integumentary';
              const isVisible = isSkinSystem
                ? effectiveSkinOption !== 'removed'
                : visibleSystems.includes(sys.id);

              const partCount = systemPartCounts[sys.id] || 0;

              const displayName =
                sys.id === 'integumentary'
                  ? 'Body Surface / Skin'
                  : sys.id === 'reproductive' && atlas?.sex === 'male'
                    ? 'Male Reproductive System'
                    : sys.name;

              return (
                <div
                  key={sys.id}
                  className={`flex items-center justify-between p-2 rounded-xl border transition ${isVisible
                      ? 'surface-solid-elevated border-white/[0.08]'
                      : 'bg-[#070B14]/40 border-transparent opacity-60'
                    }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={() => {
                        if (isSkinSystem) {
                          onSelectSkinOption?.(isVisible ? 'removed' : 'normal');
                        } else {
                          onToggleSystem(sys.id);
                        }
                      }}
                      className="text-[#71839A] hover:text-[#20D5C2] transition shrink-0 cursor-pointer"
                    >
                      {isVisible ? (
                        <CheckSquare className="w-4 h-4 text-[#20D5C2]" />
                      ) : (
                        <Square className="w-4 h-4 text-[#71839A]" />
                      )}
                    </button>
                    <div
                      className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                      style={{ backgroundColor: sys.color }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium text-slate-100 truncate">
                          {displayName}
                        </span>
                        {isSkinSystem && effectiveSkinOption === 'transparent' && (
                          <span className="text-[9px] px-1 py-0.2 bg-[#20D5C2]/15 text-[#20D5C2] rounded border border-[#20D5C2]/30 font-mono shrink-0 tabular-nums">
                            {Math.round(skinOpacity * 100)}% Translucent
                          </span>
                        )}
                        {!isSkinSystem && (
                          <span className="text-[9px] px-1 py-0.2 bg-[#101B2B] text-[#A5B4C7] rounded border border-white/[0.06] font-mono shrink-0">
                            Verified
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-[#71839A] font-mono">
                        {partCount} meshes
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedSystemFilter(sys.id);
                      setVisibleStructureCount(VISIBLE_STRUCTURES_STEP);
                      setActiveTab('structures');
                    }}
                    className="p-1 text-[#71839A] hover:text-white rounded transition shrink-0 cursor-pointer"
                    title={`View ${displayName} structures`}
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Structures Tab Content */}
      {activeTab === 'structures' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* System Dropdown Filter */}
          <div className="p-2 border-b border-white/[0.08] bg-[#070B14] flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-[#71839A] uppercase shrink-0">Filter:</span>
            <select
              value={selectedSystemFilter}
              onChange={e => {
                setSelectedSystemFilter(e.target.value as any);
                setVisibleStructureCount(VISIBLE_STRUCTURES_STEP);
              }}
              className="bg-[#0A1220] border border-white/[0.08] text-slate-200 text-xs rounded-md px-2 py-1 focus:outline-none focus:border-[#20D5C2] cursor-pointer min-w-0 flex-1"
            >
              <option value="all">All Systems ({atlas?.parts.length || 0})</option>
              {ANATOMY_SYSTEMS.filter(sys => sys.id !== 'arterial' && sys.id !== 'venous' && (systemPartCounts[sys.id] || 0) > 0).map(sys => (
                <option key={sys.id} value={sys.id}>
                  {sys.name} ({systemPartCounts[sys.id] || 0})
                </option>
              ))}
            </select>
          </div>

          <div className="px-2.5 py-1 border-b border-white/[0.06] bg-[#0A1220]/60 text-[10px] font-mono text-[#71839A] flex items-center justify-between">
            <span>Showing {visibleParts.length} of {filteredParts.length}</span>
            {selectedSystemFilter !== 'all' && (
              <button
                type="button"
                onClick={() => {
                  setSelectedSystemFilter('all');
                  setVisibleStructureCount(VISIBLE_STRUCTURES_STEP);
                }}
                className="text-[#20D5C2] hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <div
            className="flex-1 overflow-y-auto p-2 space-y-1"
            onScroll={e => {
              const el = e.currentTarget;
              if (
                visibleStructureCount < filteredParts.length &&
                el.scrollHeight - el.scrollTop - el.clientHeight < 120
              ) {
                setVisibleStructureCount(prev => Math.min(filteredParts.length, prev + VISIBLE_STRUCTURES_STEP));
              }
            }}
          >
            {filteredParts.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#71839A]">
                No anatomical structures matching search filter.
              </div>
            ) : (
              <>
                {visibleParts.map(part => {
                  const isSelected = part.id === selectedPartId;
                  const isHidden = hiddenPartIds.has(part.id);

                  return (
                    <div
                      key={part.id}
                      onClick={() => onSelectPart(part)}
                      className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg border text-xs cursor-pointer transition ${isSelected
                          ? 'bg-[#101B2B] border-[#20D5C2]/40 text-white'
                          : 'bg-[#070B14]/60 border-white/[0.04] hover:bg-[#101B2B] hover:border-white/[0.08]'
                        }`}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        <span className="block font-medium truncate text-slate-100">{part.name}</span>
                        <span className="block text-[10px] text-[#71839A] font-mono truncate">
                          {part.id} · {part.system}
                        </span>
                      </span>

                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          onTogglePartVisibility(part.id);
                        }}
                        className="p-1 text-[#71839A] hover:text-[#20D5C2] rounded transition shrink-0 cursor-pointer"
                        title={isHidden ? 'Show Structure' : 'Hide Structure'}
                      >
                        {isHidden ? (
                          <EyeOff className="w-3.5 h-3.5 text-slate-600" />
                        ) : (
                          <Eye className="w-3.5 h-3.5 text-[#20D5C2]" />
                        )}
                      </button>
                    </div>
                  );
                })}
                {visibleStructureCount < filteredParts.length && (
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleStructureCount(prev => Math.min(filteredParts.length, prev + VISIBLE_STRUCTURES_STEP))
                    }
                    className="w-full py-2 mt-1 rounded-lg bg-[#101B2B] hover:bg-[#152337] border border-white/[0.08] text-[11px] font-mono text-[#20D5C2] transition cursor-pointer"
                  >
                    Show {Math.min(VISIBLE_STRUCTURES_STEP, filteredParts.length - visibleStructureCount)} more ({filteredParts.length - visibleStructureCount} remaining)
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
