import React, { useState } from 'react';
import { BIOLOGY_TOPICS } from '../../data/biologyTopics';
import type { LibraryTopic } from '../../types/library';
import { Search, BookOpen, Clock, Award, ChevronRight, Box, Filter } from 'lucide-react';

interface TopicListProps {
  onSelectTopic: (topic: LibraryTopic) => void;
  onOpen3DAnatomy?: (systemId?: string) => void;
}

export const TopicList: React.FC<TopicListProps> = ({ onSelectTopic, onOpen3DAnatomy }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(BIOLOGY_TOPICS.map(t => t.category)))];

  const filteredTopics = BIOLOGY_TOPICS.filter(topic => {
    const matchesSearch =
      topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.overview.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || topic.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 sm:p-6 text-slate-100">
      <div className="bg-gradient-to-r from-cyan-950/80 via-[#0e1526] to-teal-950/80 border border-cyan-500/30 rounded-2xl p-6 sm:p-8 backdrop-blur-md relative overflow-hidden shadow-2xl">
        <div className="scanline-effect" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-3">
            <BookOpen className="w-3.5 h-3.5" /> Structured Biology Curriculum
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mb-2 neon-text-cyan">
            BioSphere Biology Library
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Explore 12 comprehensive biology subjects featuring in-depth theoretical explanations, NCERT/NEET key concepts, scientific glossaries, interactive vector diagrams, and direct links to 3D human anatomy.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search topics, concepts, or terms (e.g. Mitochondria, Genetics, Heart)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-[#0e1526] border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 shadow-inner"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
          <Filter className="w-4 h-4 text-cyan-400 shrink-0 mr-1" />
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-[0_0_12px_rgba(6,182,212,0.2)]'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTopics.map(topic => (
          <div
            key={topic.id}
            onClick={() => onSelectTopic(topic)}
            className="group bg-[#0e1526]/80 hover:bg-[#131d33] border border-slate-800 hover:border-cyan-500/50 rounded-xl p-5 backdrop-blur-md transition-all duration-300 cursor-pointer flex flex-col justify-between shadow-xl hover:shadow-cyan-950/40 hover:-translate-y-1 relative"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-semibold text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-2.5 py-0.5 rounded-md">
                  {topic.category}
                </span>

                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                    topic.neetImportance === 'Critical'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  <Award className="w-3 h-3" /> NEET: {topic.neetImportance}
                </span>
              </div>

              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-cyan-300 transition">
                {topic.title}
              </h3>

              <p className="text-xs text-slate-400 line-clamp-3 mb-4 leading-relaxed">
                {topic.shortDescription}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" /> {topic.readTimeMinutes} min read
              </span>

              {topic.related3DSystems && topic.related3DSystems.length > 0 && onOpen3DAnatomy && (
                <button
                  onClick={e => {
                    e.stopPropagation();
                    onOpen3DAnatomy(topic.related3DSystems?.[0]);
                  }}
                  className="text-cyan-400 hover:text-cyan-300 text-[11px] font-medium flex items-center gap-1 hover:underline"
                >
                  <Box className="w-3.5 h-3.5" /> 3D Model
                </button>
              )}

              <span className="text-cyan-400 group-hover:translate-x-1 transition font-semibold flex items-center gap-1">
                Read Lesson <ChevronRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
