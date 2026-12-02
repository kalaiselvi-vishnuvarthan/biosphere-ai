import React, { useState } from 'react';
import type { ComprehensiveLesson } from '../../types/curriculum';
import {
  ArrowLeft,
  Sparkles,
  BookOpen,
  Share2,
  CheckCircle2,
  HelpCircle,
  Clock,
  Layers,
  ChevronRight,
  Bookmark
} from 'lucide-react';

interface SubjectLessonViewProps {
  lesson: ComprehensiveLesson;
  onBack: () => void;
  onAskAiTutor: (prompt: string, disciplineId: string) => void;
  onOpenKnowledgeEntity?: (entityId: string) => void;
}

export const SubjectLessonView: React.FC<SubjectLessonViewProps> = ({
  lesson,
  onBack,
  onAskAiTutor,
  onOpenKnowledgeEntity
}) => {
  const [activeTab, setActiveTab] = useState<'content' | 'cross-links' | 'terminology' | 'review'>('content');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showExplanations, setShowExplanations] = useState<Record<number, boolean>>({});
  const [bookmarked, setBookmarked] = useState<boolean>(false);

  const handleSelectOption = (qIdx: number, optIdx: number) => {
    setSelectedAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
    setShowExplanations(prev => ({ ...prev, [qIdx]: true }));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 text-slate-100">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <button
          onClick={onBack}
          className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 flex items-center gap-2 text-xs sm:text-sm font-medium transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Disciplines
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setBookmarked(!bookmarked)}
            className={`p-2 rounded-lg border transition ${
              bookmarked
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
            title="Bookmark lesson"
          >
            <Bookmark className="w-4 h-4" />
          </button>

          <button
            onClick={() =>
              onAskAiTutor(
                `Explain the core mechanisms and physiological significance of "${lesson.title}" from the ${lesson.disciplineId} perspective.`,
                lesson.disciplineId
              )
            }
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-slate-950 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition shadow-lg shadow-cyan-950"
          >
            <Sparkles className="w-4 h-4" /> Ask AI Tutor About This Lesson
          </button>
        </div>
      </div>

      {/* Lesson Header Banner */}
      <div className="bg-[#0b1021]/90 border border-cyan-900/40 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-xl space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="uppercase font-mono px-2.5 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold">
            {lesson.disciplineId.toUpperCase()}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-slate-900 text-slate-300 border border-slate-800 font-mono">
            Subdiscipline: {lesson.subdisciplineId}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-indigo-950/80 text-indigo-300 border border-indigo-800 font-medium">
            Level: {lesson.difficulty}
          </span>
          <span className="text-slate-400 font-mono flex items-center gap-1 ml-auto">
            <Clock className="w-3.5 h-3.5" /> {lesson.estimatedMinutes} min study
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          {lesson.title}
        </h1>
        <p className="text-sm sm:text-base text-cyan-300/90 font-medium">
          {lesson.subtitle}
        </p>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/80 pt-3">
          {lesson.overview}
        </p>

        {/* Learning Objectives */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 space-y-2">
          <h4 className="text-xs font-bold text-teal-300 uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> Explicit Learning Objectives
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-300">
            {lesson.learningObjectives.map((obj, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-teal-400 font-mono font-bold shrink-0">{i + 1}.</span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Tabs Toolbar */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('content')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'content'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Core Mechanistic Lesson
        </button>

        <button
          onClick={() => setActiveTab('cross-links')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'cross-links'
              ? 'bg-teal-500/20 text-teal-300 border border-teal-500/50 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <Share2 className="w-4 h-4" /> Cross-Discipline Connections ({lesson.crossDisciplineLinks.length})
        </button>

        <button
          onClick={() => setActiveTab('terminology')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'terminology'
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/50 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <Layers className="w-4 h-4" /> Scientific Terminology ({lesson.terminology.length})
        </button>

        <button
          onClick={() => setActiveTab('review')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'review'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <HelpCircle className="w-4 h-4" /> Self-Assessment & Review ({lesson.reviewQuestions.length})
        </button>
      </div>

      {/* Tab 1: Core Mechanistic Lesson */}
      {activeTab === 'content' && (
        <div className="space-y-6">
          {lesson.sections.map((section, idx) => (
            <div
              key={idx}
              className="bg-[#0b1021]/80 border border-slate-800/80 rounded-2xl p-6 space-y-4 backdrop-blur-md"
            >
              <h3 className="text-lg font-bold text-white tracking-wide border-b border-slate-800/70 pb-2">
                {section.title}
              </h3>

              <div className="text-sm text-slate-300 leading-relaxed space-y-3">
                <p>{section.content}</p>

                {section.bulletPoints && (
                  <ul className="space-y-1.5 pt-2 pl-4 border-l-2 border-cyan-500/50 text-xs sm:text-sm text-slate-200">
                    {section.bulletPoints.map((pt, pIdx) => (
                      <li key={pIdx} className="leading-relaxed">
                        {pt}
                      </li>
                    ))}
                  </ul>
                )}

                {section.clinicalCorrelate && (
                  <div className="mt-4 p-3.5 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-200 text-xs sm:text-sm leading-relaxed">
                    <strong className="text-rose-400 block mb-1 uppercase font-mono text-[11px] tracking-wider">
                      Clinical Correlate & Pathological Mechanism:
                    </strong>
                    {section.clinicalCorrelate}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Source Provenance */}
          <div className="text-xs text-slate-500 border-t border-slate-800/80 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div>
              <strong>Peer-Reviewed Reference Sources: </strong>
              {lesson.sources.join(' • ')}
            </div>
            <span className="font-mono text-emerald-400">Verified Curriculum Record • {lesson.lastUpdated}</span>
          </div>
        </div>
      )}

      {/* Tab 2: Cross-Discipline Connections */}
      {activeTab === 'cross-links' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-800/60 text-xs sm:text-sm text-cyan-200">
            <strong>Cross-Disciplinary Biological Networks:</strong> Human biological systems operate as interconnected networks rather than isolated chapters. Below are the verified physiological, molecular, and clinical relationships connecting <em>{lesson.title}</em> across disciplines.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lesson.crossDisciplineLinks.map((link, lIdx) => (
              <div
                key={lIdx}
                className="bg-[#0b1021]/80 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="uppercase font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                      {link.sourceType}
                    </span>
                    <span className="uppercase font-mono px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800 font-bold">
                      {link.targetDisciplineId}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-bold text-slate-100 text-sm">
                    <span>{link.sourceName}</span>
                    <ChevronRight className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="text-cyan-300">{link.targetName}</span>
                  </div>

                  <div className="text-xs font-mono text-teal-400 font-semibold">
                    Relationship: {link.relationship}
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {link.explanation}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                  {onOpenKnowledgeEntity && (
                    <button
                      onClick={() => onOpenKnowledgeEntity('entity-raas-pathway')}
                      className="text-xs text-teal-400 hover:text-teal-300 font-semibold"
                    >
                      View in Knowledge Graph
                    </button>
                  )}
                  <button
                    onClick={() =>
                      onAskAiTutor(
                        `Explain the cross-disciplinary connection between "${link.sourceName}" and "${link.targetName}": ${link.explanation}`,
                        link.targetDisciplineId
                      )
                    }
                    className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold ml-auto"
                  >
                    Ask AI Tutor about this link <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Scientific Terminology */}
      {activeTab === 'terminology' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lesson.terminology.map((t, idx) => (
              <div
                key={idx}
                className="bg-[#0b1021]/80 border border-slate-800 rounded-2xl p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-100 text-sm sm:text-base">
                    {t.term}
                  </h4>
                  {t.etymology && (
                    <span className="text-[11px] text-slate-400 italic">
                      {t.etymology}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {t.definition}
                </p>

                {t.clinicalSignificance && (
                  <div className="text-xs text-amber-300/90 bg-amber-950/30 p-2.5 rounded-lg border border-amber-900/50">
                    <strong>Significance:</strong> {t.clinicalSignificance}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Review Assessment */}
      {activeTab === 'review' && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-800/60 text-xs sm:text-sm text-indigo-200">
            <strong>Lesson Self-Assessment:</strong> Test both conceptual understanding and mechanistic application. Select an answer to reveal the verified pedagogical explanation.
          </div>

          <div className="space-y-5">
            {lesson.reviewQuestions.map((q, qIdx) => {
              const selectedOpt = selectedAnswers[qIdx];
              const isAnswered = selectedOpt !== undefined;
              const isCorrect = selectedOpt === q.correctIndex;

              return (
                <div
                  key={qIdx}
                  className="bg-[#0b1021]/80 border border-slate-800 rounded-2xl p-6 space-y-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-400 font-mono">QUESTION {qIdx + 1}</span>
                    <span className="px-2.5 py-0.5 rounded bg-slate-900 text-cyan-400 border border-slate-800 font-mono text-[10px]">
                      Cognitive Level: {q.cognitiveLevel}
                    </span>
                  </div>

                  <p className="font-semibold text-slate-100 text-sm sm:text-base leading-relaxed">
                    {q.question}
                  </p>

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      let btnStyle = 'bg-slate-900/80 hover:bg-slate-800/80 border-slate-800 text-slate-300';
                      if (isAnswered) {
                        if (optIdx === q.correctIndex) {
                          btnStyle = 'bg-emerald-950/80 border-emerald-600 text-emerald-200 font-semibold';
                        } else if (optIdx === selectedOpt) {
                          btnStyle = 'bg-rose-950/80 border-rose-600 text-rose-200';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          disabled={isAnswered}
                          onClick={() => handleSelectOption(qIdx, optIdx)}
                          className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition flex items-center justify-between ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {isAnswered && optIdx === q.correctIndex && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {showExplanations[qIdx] && (
                    <div
                      className={`p-4 rounded-xl border text-xs sm:text-sm leading-relaxed space-y-1.5 ${
                        isCorrect
                          ? 'bg-emerald-950/40 border-emerald-800/70 text-emerald-200'
                          : 'bg-amber-950/40 border-amber-800/70 text-amber-200'
                      }`}
                    >
                      <strong className="block font-bold">
                        {isCorrect ? '✓ Correct Answer' : 'Explanation & Rationale:'}
                      </strong>
                      <p>{q.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
