import React, { useState, useEffect } from 'react';
import { BIOLOGY_TOPICS } from '../../data/biologyTopics';
import { ORGAN_DETAILS_DATABASE } from '../../data/anatomyDetails';
import type { NavRoute } from './Sidebar';
import { Search, X, Box, BookOpen, ArrowRight } from 'lucide-react';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: NavRoute, payload?: any) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else setQuery('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();

  const anatomyResults = Object.values(ORGAN_DETAILS_DATABASE).filter(
    d => d.commonName.toLowerCase().includes(trimmed) || d.scientificName.toLowerCase().includes(trimmed) || d.system.toLowerCase().includes(trimmed)
  );

  const topicResults = BIOLOGY_TOPICS.filter(
    t => t.title.toLowerCase().includes(trimmed) || t.shortDescription.toLowerCase().includes(trimmed) || t.category.toLowerCase().includes(trimmed)
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-start justify-center p-4 pt-16 sm:pt-24 animate-fade-in">
      <div className="bg-[#0e1526] border border-cyan-500/40 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">
        <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-900/80">
          <Search className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search anatomy organs and biology topics..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {trimmed.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              Type keywords to search across BioSphere 3D Anatomy and Biology Library.
            </div>
          ) : (
            <>
              {anatomyResults.length > 0 && (
                <div>
                  <div className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Box className="w-3.5 h-3.5" /> 3D Anatomy Structures ({anatomyResults.length})
                  </div>
                  <div className="space-y-1.5">
                    {anatomyResults.map(organ => (
                      <div
                        key={organ.id}
                        onClick={() => {
                          onNavigate('anatomy', { organId: organ.id });
                          onClose();
                        }}
                        className="p-2.5 bg-slate-900/60 hover:bg-slate-800 border border-slate-800/80 rounded-xl cursor-pointer flex items-center justify-between transition group"
                      >
                        <div>
                          <div className="font-bold text-slate-200 group-hover:text-cyan-300">
                            {organ.commonName} ({organ.scientificName})
                          </div>
                          <div className="text-[10px] text-slate-400">{organ.primaryFunction}</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {topicResults.length > 0 && (
                <div>
                  <div className="text-[11px] font-bold text-teal-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" /> Biology Lessons ({topicResults.length})
                  </div>
                  <div className="space-y-1.5">
                    {topicResults.map(topic => (
                      <div
                        key={topic.id}
                        onClick={() => {
                          onNavigate('library', { topicId: topic.id });
                          onClose();
                        }}
                        className="p-2.5 bg-slate-900/60 hover:bg-slate-800 border border-slate-800/80 rounded-xl cursor-pointer flex items-center justify-between transition group"
                      >
                        <div>
                          <div className="font-bold text-slate-200 group-hover:text-teal-300">
                            {topic.title}
                          </div>
                          <div className="text-[10px] text-slate-400">{topic.shortDescription}</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-teal-400 group-hover:translate-x-1 transition" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {anatomyResults.length === 0 && topicResults.length === 0 && (
                <div className="p-8 text-center text-slate-500">
                  No matching results found for "{query}".
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
