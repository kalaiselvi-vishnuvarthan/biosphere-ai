import React, { useState, useMemo } from 'react';
import {
  Search,
  Box,
  Layers,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Split,
  Sliders,
} from 'lucide-react';
import { biologicalModelRegistry } from '../../data/biologicalLibrary/biologicalModelRegistry';
import type { BiologicalCategory } from '../../data/biologicalLibrary/biologicalModelTypes';
import { preloadValidatedGLTF } from '../../utils/glbLoader';

interface BiologicalLibraryHubProps {
  onOpenModel: (modelId: string) => void;
}

export const BiologicalLibraryHub: React.FC<BiologicalLibraryHubProps> = ({ onOpenModel }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<BiologicalCategory | 'All'>('All');

  // Query models from expandable registry (freshly queried to ensure real-time status)
  const allModels = biologicalModelRegistry.getAllModels();

  const filteredModels = useMemo(() => {
    return biologicalModelRegistry.searchModels(searchQuery, selectedCategory);
  }, [searchQuery, selectedCategory, allModels]);

  const organCount = allModels.filter((m) => m.category === 'Organ').length;
  const tissueCount = allModels.filter((m) => m.category === 'Tissue').length;
  const cellCount = allModels.filter((m) => m.category === 'Cell').length;
  const integratedCount = allModels.filter((m) => m.status === 'integrated').length;

  const categories: { label: string; value: BiologicalCategory | 'All'; count: number }[] = [
    { label: 'All Models', value: 'All', count: allModels.length },
    { label: 'Organs', value: 'Organ', count: organCount },
    { label: 'Tissues', value: 'Tissue', count: tissueCount },
    { label: 'Cells', value: 'Cell', count: cellCount },
  ];

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] bg-[#070B14] text-slate-100 p-4 sm:p-6 lg:p-8 select-none">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* =========================================================================
            HEADER & HERO SECTION (RESTRAINED SCIENTIFIC IDENTITY)
           ========================================================================= */}
        <div className="surface-solid-secondary rounded-2xl border border-white/[0.08] p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#101B2B] border border-white/[0.08] text-[#A5B4C7] text-xs font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#20D5C2]" />
                <span>Verified Anatomical Assets · {integratedCount} Interactive Models Ready</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                3D Biological Model Library
              </h1>

              <p className="text-sm text-[#A5B4C7] leading-relaxed">
                Independently explore individual, realistic biological 3D models across organs, tissues, and cells. Each model features independent structure selection, dynamic system opacity, multi-part exploded view, and curriculum-grounded Gemini AI learning.
              </p>
            </div>

            {/* Metrics */}
            <div className="flex sm:flex-row flex-wrap gap-3 shrink-0">
              <div className="surface-solid-elevated border border-white/[0.08] rounded-xl p-3 min-w-[110px] text-center">
                <div className="text-xl font-bold text-white font-mono">{allModels.length}</div>
                <div className="text-[10px] font-mono text-[#71839A] uppercase tracking-wider">Total Models</div>
              </div>
              <div className="surface-solid-elevated border border-white/[0.08] rounded-xl p-3 min-w-[110px] text-center">
                <div className="text-xl font-bold text-[#20D5C2] font-mono">{integratedCount}</div>
                <div className="text-[10px] font-mono text-[#71839A] uppercase tracking-wider">Ready Now</div>
              </div>
              <div className="surface-solid-elevated border border-white/[0.08] rounded-xl p-3 min-w-[110px] text-center">
                <div className="text-xl font-bold text-amber-400 font-mono">{allModels.length - integratedCount}</div>
                <div className="text-[10px] font-mono text-[#71839A] uppercase tracking-wider">Pipeline</div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            SEARCH & CATEGORY FILTERS
           ========================================================================= */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-2 border cursor-pointer ${selectedCategory === cat.value
                    ? 'bg-[#20D5C2] text-[#070B14] font-semibold border-[#20D5C2]'
                    : 'bg-[#0A1220] hover:bg-[#101B2B] text-[#A5B4C7] hover:text-white border-white/[0.08]'
                  }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${selectedCategory === cat.value ? 'bg-[#070B14]/30 text-[#070B14] font-bold' : 'bg-[#101B2B] text-[#71839A]'
                    }`}
                >
                  {cat.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative min-w-[260px] sm:w-72">
            <Search className="w-4 h-4 text-[#71839A] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, ID or structure..."
              className="w-full bg-[#0A1220] text-slate-100 text-xs rounded-xl pl-9 pr-8 py-2 border border-white/[0.08] focus:outline-none focus:border-[#20D5C2] placeholder-[#71839A]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2 text-xs text-[#71839A] hover:text-white cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* =========================================================================
            MODEL CARDS GRID (15 INITIAL ENTRIES)
           ========================================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredModels.map((m) => {
            const isIntegrated = m.status === 'integrated';

            return (
              <div
                key={m.id}
                onMouseEnter={() => {
                  if (isIntegrated && m.assetPath?.endsWith('.glb')) {
                    preloadValidatedGLTF(m.assetPath);
                  }
                }}
                onClick={() => {
                  if (isIntegrated) onOpenModel(m.id);
                }}
                data-testid={`model-card-${m.id}`}
                className={`group relative rounded-2xl flex flex-col justify-between overflow-hidden transition-all duration-150 border ${isIntegrated
                    ? 'cursor-pointer surface-solid-secondary hover:bg-[#101B2B] border-white/[0.08] hover:border-white/[0.14] shadow-md'
                    : 'bg-[#0A1220]/60 border-white/[0.04] opacity-60'
                  }`}
              >
                <div>
                  {/* Card Header & Preview Image */}
                  <div className="relative h-44 w-full bg-[#070B14] overflow-hidden flex items-center justify-center border-b border-white/[0.08]">
                    {isIntegrated ? (
                      /* Real 3D Model Verified Visual Thumbnail */
                      <div className="relative w-full h-full flex items-center justify-center p-4">
                        <div className="relative flex flex-col items-center justify-center">
                          {/* BIO-001 Heart Preview */}
                          {m.id === 'BIO-001' && (
                            <div className="relative text-rose-500">
                              <svg className="w-18 h-18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                                <path d="M12 5v16" strokeDasharray="2 2" strokeOpacity="0.5" />
                                <path d="M7 10h10" strokeDasharray="2 2" strokeOpacity="0.5" />
                              </svg>
                            </div>
                          )}

                          {/* BIO-002 Neuron Preview */}
                          {m.id === 'BIO-002' && (
                            <div className="relative text-amber-400">
                              <svg className="w-18 h-18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="8" cy="12" r="3" fill="#f59e0b" fillOpacity="0.2" />
                                <circle cx="8" cy="12" r="1.5" fill="#f59e0b" />
                                <path d="M5 10L2 7M5 14L2 17M7 9L5 5M7 15L5 19M9 9L10 5" />
                                <path d="M11 12H19" strokeWidth="2" />
                                <rect x="13" y="10.5" width="2" height="3" rx="1" fill="#fbbf24" stroke="#d97706" />
                                <rect x="16" y="10.5" width="2" height="3" rx="1" fill="#fbbf24" stroke="#d97706" />
                                <path d="M19 12L22 9M19 12L22 15M19 12L22 12" />
                              </svg>
                            </div>
                          )}

                          {/* BIO-003 Red Blood Cell Preview */}
                          {m.id === 'BIO-003' && (
                            <div className="relative text-rose-500">
                              <svg className="w-18 h-18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
                                <ellipse cx="12" cy="12" rx="9" ry="5.5" fill="#dc2626" fillOpacity="0.2" />
                                <ellipse cx="12" cy="12" rx="5" ry="2.8" strokeDasharray="2 2" strokeOpacity="0.8" />
                                <circle cx="12" cy="12" r="2" fill="#ef4444" fillOpacity="0.6" />
                              </svg>
                            </div>
                          )}

                          {/* BIO-004 White Blood Cell Preview */}
                          {m.id === 'BIO-004' && (
                            <div className="relative text-sky-400">
                              <svg className="w-18 h-18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
                                <circle cx="12" cy="12" r="8.5" fill="#0284c7" fillOpacity="0.15" stroke="#38bdf8" strokeDasharray="2 2" />
                                <path d="M9 10c0-1.5 1-2.5 3-2.5s3 1 3 2.5c0 2-2 3-3 4-1-1-3-2-3-4Z" fill="#38bdf8" fillOpacity="0.4" />
                              </svg>
                            </div>
                          )}

                          {/* BIO-005 Human Brain Preview */}
                          {m.id === 'BIO-005' && (
                            <div className="relative text-sky-400">
                              <svg className="w-18 h-18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
                                <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-5.04Z" fill="#0284c7" fillOpacity="0.15" />
                                <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-5.04Z" fill="#38bdf8" fillOpacity="0.2" />
                              </svg>
                            </div>
                          )}

                          {/* BIO-006 Sperm Cell Preview */}
                          {m.id === 'BIO-006' && (
                            <div className="relative text-teal-400">
                              <svg className="w-18 h-18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
                                <ellipse cx="6" cy="12" rx="4" ry="2.5" fill="#0d9488" fillOpacity="0.2" stroke="#2dd4bf" />
                                <circle cx="5" cy="12" r="1.2" fill="#2dd4bf" />
                                <path d="M10 12c4 0 4-4 8-4s4 4 6 4" stroke="#2dd4bf" strokeWidth="1.5" />
                              </svg>
                            </div>
                          )}

                          {/* BIO-007 Human Ovum Preview */}
                          {m.id === 'BIO-007' && (
                            <div className="relative text-rose-400">
                              <svg className="w-18 h-18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                                <circle cx="12" cy="12" r="9.5" fill="#fbbf24" fillOpacity="0.1" stroke="#f59e0b" strokeDasharray="2 2" />
                                <circle cx="12" cy="12" r="7.5" fill="#38bdf8" fillOpacity="0.2" stroke="#38bdf8" />
                                <circle cx="12" cy="12" r="5.5" fill="#fda4af" fillOpacity="0.4" stroke="#f43f5e" />
                              </svg>
                            </div>
                          )}

                          {/* BIO-008 Human Lungs Preview */}
                          {m.id === 'BIO-008' && (
                            <div className="relative text-sky-400">
                              <svg className="w-18 h-18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 3v9M12 9l-4 3M12 9l4 3" strokeWidth="1.8" />
                                <path d="M7.5 7.5C5 8.5 4 11 4 15c0 3.5 2 6 4.5 6 1.5 0 2.5-1 3.5-3" fill="#38bdf8" fillOpacity="0.2" />
                                <path d="M16.5 7.5C19 8.5 20 11 20 15c0 3.5-2 6-4.5 6-1.5 0-2.5-1-3.5-3" fill="#0284c7" fillOpacity="0.2" />
                              </svg>
                            </div>
                          )}

                          {/* BIO-009 Human Liver Preview */}
                          {m.id === 'BIO-009' && (
                            <div className="relative text-amber-500">
                              <svg className="w-18 h-18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 10c0-3 3-5 8-5 7 0 9 3 9 7s-3 8-7 8c-6 0-10-3-10-10Z" fill="#b45309" fillOpacity="0.2" stroke="#f59e0b" />
                                <path d="M12 5c-1 3-1 8 0 11" stroke="#f8fafc" strokeWidth="1.5" />
                              </svg>
                            </div>
                          )}

                          {/* BIO-010 Human Kidney Preview */}
                          {m.id === 'BIO-010' && (
                            <div className="relative text-rose-500">
                              <svg className="w-18 h-18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 2C8 2 5 6 5 12c0 6 3 10 7 10 3 0 5-2 5-5 0-2-1-3-3-4 2-1 3-2 3-4 0-5-2-9-5-9Z" fill="#991b1b" fillOpacity="0.2" stroke="#ef4444" />
                              </svg>
                            </div>
                          )}

                          <span className="text-[10px] font-mono text-[#A5B4C7] mt-1 bg-[#101B2B] px-2 py-0.5 rounded border border-white/[0.08]">
                            {m.id === 'BIO-001' && '11 Selectable Meshes · BodyParts3D'}
                            {m.id === 'BIO-002' && '9 Structures · Action Potential Simulation'}
                            {m.id === 'BIO-003' && 'Biconcave RBC · Gas Transport'}
                            {m.id === 'BIO-004' && '5 Leukocyte Subtypes · Phagocytosis'}
                            {m.id === 'BIO-005' && '14 Segmented Lobes · Atlas Anatomy'}
                            {m.id === 'BIO-006' && '10 Structures · Motility Simulation'}
                            {m.id === 'BIO-007' && 'Metaphase II Oocyte · Fertilization'}
                            {m.id === 'BIO-008' && '57 Meshes · 5 Lobes · Respiration'}
                            {m.id === 'BIO-009' && '4 Lobes · Porta Hepatis'}
                            {m.id === 'BIO-010' && 'Coronal Cutaway · 8 Pyramids'}
                            {!['BIO-001', 'BIO-002', 'BIO-003', 'BIO-004', 'BIO-005', 'BIO-006', 'BIO-007', 'BIO-008', 'BIO-009', 'BIO-010'].includes(m.id) && 'Integrated 3D Geometry'}
                          </span>
                        </div>

                        {/* Top Badges */}
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#101B2B] text-white border border-white/[0.08]">
                            {m.id}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#101B2B] text-[#A5B4C7] border border-white/[0.08]">
                            {m.category}
                          </span>
                        </div>

                        <div className="absolute top-3 right-3">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#101B2B] text-[#20D5C2] border border-[#20D5C2]/30">
                            <CheckCircle2 className="w-3 h-3" />
                            Ready
                          </span>
                        </div>
                      </div>
                    ) : (
                      /* Pipeline Status */
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2 bg-[#070B14]">
                        <div className="w-10 h-10 rounded-xl bg-[#101B2B] border border-white/[0.08] flex items-center justify-center text-[#71839A]">
                          <Box className="w-5 h-5 stroke-[1.2]" />
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#101B2B] text-[#71839A] border border-white/[0.06]">
                          <Clock className="w-3 h-3" />
                          <span>In Pipeline</span>
                        </div>

                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono text-[#71839A] bg-[#101B2B] border border-white/[0.06]">
                            {m.id}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] text-[#71839A] bg-[#101B2B] border border-white/[0.06]">
                            {m.category}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-[#20D5C2] transition-colors">
                        {m.name}
                      </h3>
                      <p className="text-xs text-[#71839A] italic">
                        {m.scientificName}
                      </p>
                    </div>

                    <p className="text-xs text-[#A5B4C7] line-clamp-2 leading-relaxed">
                      {m.description}
                    </p>

                    {/* Features Tags */}
                    <div className="pt-2 border-t border-white/[0.06] flex flex-wrap gap-1.5">
                      {m.supportsExplodedView && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] bg-[#101B2B] text-[#A5B4C7] border border-white/[0.06]">
                          <Split className="w-2.5 h-2.5 text-rose-400" />
                          Exploded
                        </span>
                      )}
                      {m.supportsSystemOpacity && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] bg-[#101B2B] text-[#A5B4C7] border border-white/[0.06]">
                          <Sliders className="w-2.5 h-2.5 text-[#20D5C2]" />
                          Opacity
                        </span>
                      )}
                      {m.supportsHierarchy && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] bg-[#101B2B] text-[#A5B4C7] border border-white/[0.06]">
                          <Layers className="w-2.5 h-2.5 text-emerald-400" />
                          Hierarchy
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] bg-[#101B2B] text-[#A5B4C7] border border-white/[0.06]">
                        <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                        AI Tutor
                      </span>
                    </div>

                    {/* Attribution */}
                    <div className="text-[10px] text-[#71839A] flex items-center gap-1 pt-1 font-mono">
                      <ShieldCheck className="w-3 h-3 text-[#71839A] shrink-0" />
                      <span className="truncate">Source: {m.attribution?.source || 'BioSphere Anatomy Team'}</span>
                    </div>
                  </div>
                </div>

                {/* Card Action Button */}
                <div className="p-4 pt-0">
                  {isIntegrated ? (
                    <button
                      onClick={() => onOpenModel(m.id)}
                      className="w-full py-2 px-3 rounded-lg font-semibold text-xs bg-[#20D5C2] hover:bg-[#1bbba9] text-[#070B14] flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <span>Explore Model</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  ) : (
                    <div className="w-full py-1.5 px-3 rounded-lg text-center text-xs text-[#71839A] bg-[#101B2B] border border-white/[0.06]">
                      Pipeline Integration
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
