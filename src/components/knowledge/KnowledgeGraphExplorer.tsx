import React, { useState } from 'react';
import { HUMAN_BIOLOGY_KNOWLEDGE_GRAPH } from '../../data/knowledgeGraph';
import type { KnowledgeEntity } from '../../types/curriculum';
import {
  Cpu,
  Search,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Layers,
  ChevronRight
} from 'lucide-react';

interface KnowledgeGraphExplorerProps {
  initialEntityId?: string;
  onAskAiTutor: (prompt: string, disciplineId: string) => void;
  onOpenLesson?: (topicId: string) => void;
}

export const KnowledgeGraphExplorer: React.FC<KnowledgeGraphExplorerProps> = ({
  initialEntityId,
  onAskAiTutor
}) => {
  const [selectedEntity, setSelectedEntity] = useState<KnowledgeEntity>(() => {
    if (initialEntityId) {
      const found = HUMAN_BIOLOGY_KNOWLEDGE_GRAPH.find(e => e.id === initialEntityId);
      if (found) return found;
    }
    return HUMAN_BIOLOGY_KNOWLEDGE_GRAPH[0];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  const entityTypes = [
    { id: 'all', label: 'All Concepts' },
    { id: 'hormone', label: 'Hormones' },
    { id: 'gene', label: 'Genes' },
    { id: 'neuron', label: 'Neurons' },
    { id: 'organ', label: 'Organs' },
    { id: 'nutrient', label: 'Nutrients' },
    { id: 'pathway', label: 'Pathways' }
  ];

  const filteredEntities = HUMAN_BIOLOGY_KNOWLEDGE_GRAPH.filter(ent => {
    const matchesType = filterType === 'all' || ent.entityType === filterType;
    const matchesSearch =
      ent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ent.scientificName && ent.scientificName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      ent.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 text-slate-100">
      {/* Header */}
      <div className="liquid-glass border border-teal-500/25 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-3 select-none">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-[#65E6F2] text-xs font-semibold uppercase tracking-wider">
          <Cpu className="w-3.5 h-3.5 text-[#19D3C5]" />
          Verified Interconnected Knowledge Base & Biological Networks
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Cross-Discipline <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#19D3C5] via-[#65E6F2] to-teal-200">Knowledge Graph</span>
        </h1>
        <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
          Navigate human biology as an interconnected web. Explore how genes dictate molecular proteins, how hormones signal organs, how neurons control behavior, and how biochemical cascades precipitate clinical disease mechanisms.
        </p>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Entity Directory (5 cols) */}
        <div className="lg:col-span-5 liquid-glass border border-teal-500/20 rounded-3xl p-4 sm:p-5 space-y-4 backdrop-blur-md">
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search hormones, genes, organs, neurons, nutrients..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950/70 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Type Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {entityTypes.map(t => (
                <button
                  key={t.id}
                  onClick={() => setFilterType(t.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition border ${
                    filterType === t.id
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/60'
                      : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border-slate-800/60'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Entity List */}
          <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
            {filteredEntities.map(ent => {
              const active = ent.id === selectedEntity.id;
              return (
                <button
                  key={ent.id}
                  onClick={() => setSelectedEntity(ent)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition flex flex-col gap-1.5 ${
                    active
                      ? 'bg-cyan-950/50 border-cyan-500/70 shadow-lg shadow-cyan-950/20'
                      : 'bg-slate-900/50 hover:bg-slate-800/60 border-slate-800/70 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-100 flex items-center gap-2">
                      {ent.name}
                    </span>
                    <span className="uppercase font-mono px-2 py-0.5 rounded bg-slate-950 text-cyan-400 border border-slate-800 text-[10px]">
                      {ent.entityType}
                    </span>
                  </div>

                  {ent.scientificName && (
                    <span className="text-[11px] text-slate-400 font-mono italic">
                      {ent.scientificName}
                    </span>
                  )}

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {ent.summary}
                  </p>

                  <div className="flex items-center justify-between text-[11px] pt-1 text-slate-500">
                    <span className="uppercase font-mono">{ent.primaryDisciplineId}</span>
                    <span className="text-teal-400 font-semibold flex items-center gap-1">
                      {ent.connections.length} Cross-Links <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Entity Deep-Dive & Cross-Discipline Network (7 cols) */}
        <div className="lg:col-span-7 bg-[#0b1021]/90 border border-cyan-900/40 rounded-3xl p-6 sm:p-8 space-y-6 backdrop-blur-xl shadow-2xl">
          {/* Header */}
          <div className="space-y-3 border-b border-slate-800/80 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="uppercase font-mono px-3 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 text-xs font-bold">
                  {selectedEntity.entityType.toUpperCase()}
                </span>
                <span className="uppercase font-mono px-3 py-1 rounded-full bg-slate-900 text-slate-300 border border-slate-800 text-xs">
                  {selectedEntity.primaryDisciplineId}
                </span>
              </div>

              <span className="text-emerald-400 text-xs font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified Knowledge Record
              </span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {selectedEntity.name}
              </h2>
              {selectedEntity.scientificName && (
                <p className="text-xs sm:text-sm text-cyan-300 font-mono mt-0.5">
                  {selectedEntity.scientificName}
                </p>
              )}
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              {selectedEntity.summary}
            </p>

            <button
              onClick={() =>
                onAskAiTutor(
                  `Provide an in-depth biological breakdown of "${selectedEntity.name}" (${selectedEntity.scientificName || ''}) and its cross-disciplinary physiological impact.`,
                  selectedEntity.primaryDisciplineId
                )
              }
              className="mt-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-slate-950 text-xs sm:text-sm font-bold flex items-center gap-2 transition shadow-lg shadow-cyan-950"
            >
              <Sparkles className="w-4 h-4" /> Ask AI Tutor to Synthesize {selectedEntity.name}
            </button>
          </div>

          {/* Detailed Mechanisms */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-teal-300 uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4" /> Core Biological & Molecular Mechanisms
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-950/70 p-4 rounded-2xl border border-slate-800/80">
              {selectedEntity.mechanisms.map((mech, mIdx) => (
                <li key={mIdx} className="flex items-start gap-2.5">
                  <span className="text-cyan-400 font-mono font-bold shrink-0">{mIdx + 1}.</span>
                  <span>{mech}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Interconnected Cross-Discipline Relationships */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4" /> Cross-Disciplinary Biological Network
            </h3>

            <div className="space-y-2.5">
              {selectedEntity.connections.map((conn, cIdx) => (
                <div
                  key={cIdx}
                  className="bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-4 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono text-cyan-400 font-semibold uppercase text-[10px] px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800">
                        {conn.relationship}
                      </span>
                      <span className="text-slate-400 font-mono text-[10px]">
                        Target: {conn.targetType} • {conn.disciplineId.toUpperCase()}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-100 text-sm">
                      {conn.targetName}
                    </h4>
                  </div>

                  <button
                    onClick={() =>
                      onAskAiTutor(
                        `How does ${selectedEntity.name} relate to ${conn.targetName} via: "${conn.relationship}"? Explain the molecular and physiological pathway.`,
                        conn.disciplineId
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 transition shrink-0"
                  >
                    Explore Relationship <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Sources and Provenance */}
          <div className="pt-4 border-t border-slate-800/80 text-xs text-slate-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div>
              <strong>Peer-Reviewed Sources: </strong>
              {selectedEntity.sources.join(' • ')}
            </div>
            <span className="font-mono text-emerald-400">Stable Concept ID: {selectedEntity.id}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
