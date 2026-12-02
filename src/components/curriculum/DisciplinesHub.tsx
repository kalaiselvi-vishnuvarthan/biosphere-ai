import React, { useState } from 'react';
import {
  HUMAN_BIOLOGY_DISCIPLINES,
  COMPREHENSIVE_LESSONS
} from '../../data/humanBiologyCurriculum';
import type { ComprehensiveLesson } from '../../types/curriculum';
import {
  BookOpen,
  Sparkles,
  Layers,
  Activity,
  Dna,
  GitBranch,
  Atom,
  Brain,
  Smile,
  Shield,
  Bug,
  AlertTriangle,
  HeartHandshake,
  Heart,
  Utensils,
  Clock,
  Globe,
  Cpu,
  Compass,
  ArrowRight,
  Filter,
  CheckCircle2
} from 'lucide-react';

interface DisciplinesHubProps {
  onSelectLesson: (lesson: ComprehensiveLesson) => void;
  onOpenTutorForDiscipline: (disciplineId: string) => void;
  onOpenKnowledgeGraph: (entityId?: string) => void;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  Layers,
  Activity,
  Dna,
  GitBranch,
  Atom,
  Brain,
  Smile,
  Shield,
  Bug,
  AlertTriangle,
  HeartHandshake,
  Sparkles,
  Heart,
  Utensils,
  Clock,
  Globe,
  Cpu,
  Compass
};

export const DisciplinesHub: React.FC<DisciplinesHubProps> = ({
  onSelectLesson,
  onOpenTutorForDiscipline,
  onOpenKnowledgeGraph
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    { id: 'all', label: 'All 18 Disciplines' },
    { id: 'structural', label: 'Structural & Anatomy' },
    { id: 'physiological', label: 'Physiology & Dynamics' },
    { id: 'molecular-cellular', label: 'Molecular & Cell' },
    { id: 'genetics-genomics', label: 'Genetics & Genomics' },
    { id: 'biochemical', label: 'Biochemistry & Metabolism' },
    { id: 'neuro-behavioral', label: 'Neuroscience & Psychology' },
    { id: 'immunological-microbial', label: 'Immunology & Microbiome' },
    { id: 'pathological-clinical', label: 'Pathology & Disease' },
    { id: 'developmental-endocrine', label: 'Endocrine & Development' },
    { id: 'integrative-systems', label: 'Systems & Aging' },
    { id: 'specialist', label: 'Specialist Biomedical' }
  ];

  const filteredDisciplines = HUMAN_BIOLOGY_DISCIPLINES.filter(d => {
    const matchesCat = selectedCategory === 'all' || d.category === selectedCategory;
    const matchesSearch =
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.subdisciplines.some(sub => sub.name.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 text-slate-100">
      {/* Hero Header */}
      <div className="surface-solid-secondary border border-white/[0.08] rounded-2xl p-6 sm:p-8 shadow-xl select-none">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#101B2B] border border-white/[0.08] text-[#A5B4C7] text-xs font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-[#20D5C2]" />
              <span>Complete Human Biology Learning & AI Research Platform</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Curriculum & 18 Disciplines
            </h1>
            <p className="text-sm text-[#A5B4C7] leading-relaxed">
              Explore the full spectrum of human biology from molecular structures and genomic architecture through tissues, organ systems, behavior, host immunology, and population genetics.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={() => onOpenKnowledgeGraph()}
              className="px-3.5 py-2 rounded-xl bg-[#101B2B] hover:bg-[#152337] text-slate-200 border border-white/[0.08] hover:border-white/[0.14] transition text-xs font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <Cpu className="w-4 h-4 text-[#20D5C2]" />
              <span>Knowledge Graph</span>
            </button>
            <button
              onClick={() => onOpenTutorForDiscipline('central')}
              className="px-4 py-2 rounded-xl bg-[#20D5C2] hover:bg-[#1bbba9] text-[#070B14] font-semibold transition text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Biology Tutor</span>
            </button>
          </div>
        </div>

        {/* Global Search and Category Filters */}
        <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-col gap-3.5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search branches, subdisciplines, or concepts..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-[#070B14] border border-white/[0.08] focus:border-[#20D5C2] rounded-xl px-3.5 py-2 text-xs text-slate-200 placeholder-[#71839A] focus:outline-none"
              />
            </div>
            <div className="text-xs text-[#71839A] font-mono flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-[#20D5C2]" />
              <span>Showing {filteredDisciplines.length} of {HUMAN_BIOLOGY_DISCIPLINES.length} Disciplines</span>
            </div>
          </div>

          {/* Category Badges */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition border cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#20D5C2] text-[#070B14] font-semibold border-[#20D5C2]'
                    : 'bg-[#0A1220] text-[#71839A] hover:text-white border-white/[0.06]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Lessons Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-teal-400" />
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-wide">
              Featured Comprehensive Lessons & Mechanistic Deep-Dives
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {COMPREHENSIVE_LESSONS.length} Verified Lessons Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {COMPREHENSIVE_LESSONS.map(lesson => (
            <div
              key={lesson.id}
              onClick={() => onSelectLesson(lesson)}
              className="group bg-slate-900/70 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-4 transition-all duration-300 flex flex-col justify-between cursor-pointer hover:shadow-xl hover:shadow-cyan-950/20"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="uppercase font-mono px-2 py-0.5 rounded bg-cyan-950/90 text-cyan-400 border border-cyan-800">
                    {lesson.disciplineId}
                  </span>
                  <span className="text-slate-400 font-mono">{lesson.estimatedMinutes} min read</span>
                </div>

                <h3 className="font-bold text-slate-100 text-sm group-hover:text-cyan-300 transition line-clamp-2">
                  {lesson.title}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {lesson.subtitle}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/70 flex items-center justify-between text-xs">
                <span className="text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                </span>
                <span className="text-cyan-400 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Read Lesson <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Complete 18 Disciplines Catalog */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-wide">
              Complete Human Biology Disciplines (A through R)
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDisciplines.map(discipline => {
            const IconComponent = ICON_MAP[discipline.iconName] || Layers;
            return (
              <div
                key={discipline.id}
                className="bg-[#0b1021]/80 border border-slate-800/80 hover:border-slate-700/80 rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 backdrop-blur-md hover:shadow-xl"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-md"
                        style={{ backgroundColor: `${discipline.color}25`, border: `1px solid ${discipline.color}50` }}
                      >
                        <IconComponent className="w-5 h-5" style={{ color: discipline.color }} />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="text-[10px] font-mono px-1.5 py-0.2 rounded font-bold"
                            style={{ backgroundColor: `${discipline.color}20`, color: discipline.color }}
                          >
                            DISCIPLINE {discipline.code}
                          </span>
                        </div>
                        <h3 className="font-bold text-base text-slate-100 mt-0.5">
                          {discipline.name}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {discipline.description}
                  </p>

                  {/* Subdisciplines Badges */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                      Subdisciplines & Branches:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {discipline.subdisciplines.map(sub => (
                        <span
                          key={sub.id}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900/90 text-slate-300 border border-slate-800"
                        >
                          {sub.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onOpenTutorForDiscipline(discipline.id)}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-800/60 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                    title={`Open AI Tutor configured for ${discipline.name}`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    {discipline.shortName} AI Tutor
                  </button>

                  <button
                    onClick={() => {
                      const lesson = COMPREHENSIVE_LESSONS.find(l => l.disciplineId === discipline.id);
                      if (lesson) onSelectLesson(lesson);
                      else onOpenTutorForDiscipline(discipline.id);
                    }}
                    className="py-1.5 px-3 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700/60 text-xs font-medium flex items-center justify-center gap-1 transition"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Lessons
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
