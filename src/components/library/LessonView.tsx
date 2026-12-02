import React, { useState } from 'react';
import type { LibraryTopic } from '../../types/library';
import { DiagramViewer } from './DiagramViewer';
import { ArrowLeft, BookOpen, Sparkles, Box, Award, Bookmark } from 'lucide-react';

interface LessonViewProps {
  topic: LibraryTopic;
  onBack: () => void;
  onAskAiTutor: (prompt: string) => void;
  onOpen3DAnatomy?: (systemId?: string) => void;
}

export const LessonView: React.FC<LessonViewProps> = ({
  topic,
  onBack,
  onAskAiTutor,
  onOpen3DAnatomy
}) => {
  const [activeTab, setActiveTab] = useState<'concepts' | 'terminology' | 'diagrams'>('concepts');
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 text-slate-100 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-2 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Biology Library
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setBookmarked(!bookmarked)}
            className={`p-2 rounded-lg border text-xs font-medium transition flex items-center gap-1.5 ${
              bookmarked
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border-slate-800'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-amber-400' : ''}`} />
            <span className="hidden sm:inline">{bookmarked ? 'Bookmarked' : 'Bookmark Lesson'}</span>
          </button>

          <button
            onClick={() =>
              onAskAiTutor(`I am reading the lesson on "${topic.title}". Please summarize the most critical concepts and NEET high-yield questions from this topic.`)
            }
            className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow-lg shadow-cyan-950"
          >
            <Sparkles className="w-4 h-4" /> Ask AI Tutor
          </button>
        </div>
      </div>

      <div className="bg-gradient-to-br from-[#0e1526] via-[#101b33] to-[#070a12] border border-cyan-500/30 rounded-2xl p-6 sm:p-8 backdrop-blur-md relative overflow-hidden shadow-2xl">
        <div className="scanline-effect" />
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-xs font-semibold text-cyan-400 bg-cyan-950/80 border border-cyan-800 px-3 py-1 rounded-full">
              {topic.category}
            </span>
            <span className="text-xs font-bold text-amber-300 bg-amber-950/80 border border-amber-800 px-3 py-1 rounded-full flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> NEET: {topic.neetImportance}
            </span>
            {topic.related3DSystems && topic.related3DSystems.length > 0 && onOpen3DAnatomy && (
              <button
                onClick={() => onOpen3DAnatomy(topic.related3DSystems?.[0])}
                className="text-xs font-semibold text-teal-300 bg-teal-950/80 border border-teal-800 px-3 py-1 rounded-full flex items-center gap-1 hover:bg-teal-900 transition"
              >
                <Box className="w-3.5 h-3.5" /> Interactive 3D Anatomy Model
              </button>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white mb-3 tracking-tight neon-text-cyan">
            {topic.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-4xl">
            {topic.overview}
          </p>
        </div>
      </div>

      <div className="flex border-b border-slate-800 bg-slate-900/40 rounded-xl p-1 gap-1">
        <button
          onClick={() => setActiveTab('concepts')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
            activeTab === 'concepts'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Key Concepts ({topic.keyConcepts.length})
        </button>

        <button
          onClick={() => setActiveTab('terminology')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
            activeTab === 'terminology'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Glossary ({topic.terminology.length})
        </button>

        <button
          onClick={() => setActiveTab('diagrams')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
            activeTab === 'diagrams'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Diagrams ({topic.diagrams.length})
        </button>
      </div>

      {activeTab === 'concepts' && (
        <div className="space-y-5">
          {topic.keyConcepts.map((concept, idx) => (
            <div
              key={idx}
              className="bg-[#0e1526]/80 border border-slate-800 rounded-xl p-5 sm:p-6 backdrop-blur-md shadow-xl"
            >
              <h3 className="text-lg font-bold text-cyan-300 mb-2 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-400 text-xs flex items-center justify-center font-mono shrink-0">
                  {idx + 1}
                </span>
                {concept.title}
              </h3>

              <p className="text-xs font-semibold text-slate-400 mb-3 italic">
                {concept.summary}
              </p>

              <p className="text-sm text-slate-200 leading-relaxed mb-4">
                {concept.content}
              </p>

              {concept.bullets && concept.bullets.length > 0 && (
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-3.5">
                  <div className="text-xs font-bold text-teal-400 mb-2">High-Yield Points:</div>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside">
                    {concept.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="leading-relaxed">
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'terminology' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {topic.terminology.map((term, idx) => (
            <div
              key={idx}
              className="bg-[#0e1526]/80 border border-slate-800 rounded-xl p-4 backdrop-blur-md"
            >
              <div className="text-sm font-bold text-cyan-300 mb-1">{term.term}</div>
              <p className="text-xs text-slate-300 leading-relaxed mb-2">
                {term.definition}
              </p>
              {term.etymology && (
                <div className="text-[11px] font-mono text-slate-400 bg-slate-900/60 p-1.5 rounded border border-slate-800">
                  Etymology: {term.etymology}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'diagrams' && (
        <div className="space-y-4">
          {topic.diagrams.map(diagram => (
            <DiagramViewer key={diagram.id} diagram={diagram} />
          ))}
        </div>
      )}
    </div>
  );
};
