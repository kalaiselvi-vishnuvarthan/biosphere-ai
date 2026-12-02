import React, { useState } from 'react';
import { HUMAN_BIOLOGY_DISCIPLINES, COMPREHENSIVE_LESSONS } from '../../data/humanBiologyCurriculum';
import { NEET_QUESTION_BANK } from '../../data/neetQuestions';
import {
  Award,
  HelpCircle,
  Sparkles,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  BookOpen,
  ArrowRight
} from 'lucide-react';

interface AssessmentQuestion {
  id: string;
  disciplineId: string;
  disciplineName: string;
  tier: 'foundational' | 'advanced' | 'clinical' | 'neet';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceExam?: string;
}

interface AssessmentCenterProps {
  onAskAiTutor: (prompt: string, disciplineId: string) => void;
  onOpenLesson?: (lessonId: string) => void;
}

export const AssessmentCenter: React.FC<AssessmentCenterProps> = ({
  onAskAiTutor,
  onOpenLesson
}) => {
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('all');
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [isExamCompleted, setIsExamCompleted] = useState<boolean>(false);
  const [showInstantExplanation, setShowInstantExplanation] = useState<boolean>(true);

  // Combine questions from lessons and NEET bank into master multi-tier question pool
  const masterQuestionPool: AssessmentQuestion[] = [
    // Questions from Comprehensive Lessons
    ...COMPREHENSIVE_LESSONS.flatMap((lesson, lIdx) =>
      lesson.reviewQuestions.map((rq, qIdx) => ({
        id: `lesson-q-${lIdx}-${qIdx}`,
        disciplineId: lesson.disciplineId,
        disciplineName: HUMAN_BIOLOGY_DISCIPLINES.find(d => d.id === lesson.disciplineId)?.name || 'Human Biology',
        tier: (lesson.difficulty === 'Foundational' ? 'foundational' : lesson.difficulty === 'Clinical & Research' ? 'clinical' : 'advanced') as any,
        question: rq.question,
        options: rq.options,
        correctIndex: rq.correctIndex,
        explanation: rq.explanation,
        sourceExam: `Lesson Review: ${lesson.title}`
      }))
    ),
    // Advanced & Clinical Synthetic Questions
    {
      id: 'adv-q-1',
      disciplineId: 'immunology',
      disciplineName: 'Human Immunology',
      tier: 'clinical',
      question: 'A 24-year-old patient presents with severe recurrent Neisseria meningitidis infections. Which component of the complement cascade is most likely deficient?',
      options: [
        'C1 inhibitor (C1-INH)',
        'Membrane Attack Complex (C5b-9)',
        'Decay Accelerating Factor (CD55)',
        'Mannose-Binding Lectin (MBL)'
      ],
      correctIndex: 1,
      explanation: 'Deficiency of the terminal complement components (C5, C6, C7, C8, or C9) impairs formation of the Membrane Attack Complex (MAC / C5b-9), predisposing specifically to recurrent invasive Neisseria bacteremia.',
      sourceExam: 'USMLE Step 1 / Biomedical Immunology Core'
    },
    {
      id: 'adv-q-2',
      disciplineId: 'biochemistry',
      disciplineName: 'Human Biochemistry and Metabolism',
      tier: 'advanced',
      question: 'Under conditions of high glucagon and low insulin, which hepatocyte enzyme is allosterically inhibited to prevent futile cycling of glucose-6-phosphate?',
      options: [
        'Phosphofructokinase-1 (PFK-1)',
        'Pyruvate Carboxylase',
        'Glucose-6-Phosphatase',
        'Fructose-1,6-Bisphosphatase'
      ],
      correctIndex: 0,
      explanation: 'Glucagon promotes PKA phosphorylation of the bifunctional enzyme PFK-2/FBPase-2, lowering fructose 2,6-bisphosphate levels. This relieves inhibition of FBPase-1 while strongly inhibiting PFK-1, halting glycolysis and directing carbon flux into gluconeogenesis.',
      sourceExam: 'Advanced Metabolic Biochemistry'
    },
    {
      id: 'adv-q-3',
      disciplineId: 'neuroscience',
      disciplineName: 'Human Neuroscience',
      tier: 'advanced',
      question: 'In the basal ganglia direct pathway, dopamine binding to which receptor subtype promotes motor cortex disinhibition?',
      options: [
        'D2 receptors coupled to Gi (inhibitory)',
        'D1 receptors coupled to Gs (stimulatory)',
        'GABA-B metabotropic receptors',
        'Nicotinic alpha-7 acetylcholine receptors'
      ],
      correctIndex: 1,
      explanation: 'Dopamine from the substantia nigra pars compacta acts on D1 receptors (coupled to Gs/Golf) on striatal medium spiny neurons, activating the direct pathway which inhibits the GPi/SNr and releases the thalamus from tonic inhibition.',
      sourceExam: 'Advanced Systems Neurobiology'
    },
    // Questions from NEET Bank
    ...NEET_QUESTION_BANK.map((nq, idx) => ({
      id: `neet-bank-${idx}`,
      disciplineId: nq.topicId.includes('cell') ? 'molecular-cellular' : nq.topicId.includes('bio') ? 'biochemistry' : 'physiology',
      disciplineName: 'Medical Entrance Biology',
      tier: 'neet' as const,
      question: nq.question,
      options: nq.options.map(o => o.text),
      correctIndex: nq.correctOptionId,
      explanation: nq.explanation,
      sourceExam: 'NEET Past Examination Archive'
    }))
  ];

  const filteredQuestions = masterQuestionPool.filter(q => {
    const matchesTier = selectedTier === 'all' || q.tier === selectedTier;
    const matchesDisc = selectedDiscipline === 'all' || q.disciplineId === selectedDiscipline;
    return matchesTier && matchesDisc;
  });

  const activeQuestion = filteredQuestions[activeQuestionIndex] || filteredQuestions[0];
  const totalQuestions = filteredQuestions.length;

  const handleSelectOption = (optIdx: number) => {
    if (userAnswers[activeQuestionIndex] !== undefined) return;
    setUserAnswers(prev => ({ ...prev, [activeQuestionIndex]: optIdx }));
  };

  const handleNext = () => {
    if (activeQuestionIndex < totalQuestions - 1) {
      setActiveQuestionIndex(prev => prev + 1);
    } else {
      setIsExamCompleted(true);
    }
  };

  const handleResetExam = () => {
    setUserAnswers({});
    setActiveQuestionIndex(0);
    setIsExamCompleted(false);
  };

  const calculateScore = () => {
    let correct = 0;
    filteredQuestions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctIndex) correct++;
    });
    return correct;
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 text-slate-100">
      {/* Header Banner */}
      <div className="surface-solid-secondary border border-white/[0.08] rounded-2xl p-6 sm:p-8 space-y-4 select-none shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#101B2B] border border-white/[0.08] text-[#A5B4C7] text-xs font-mono">
            <Award className="w-3.5 h-3.5 text-[#20D5C2]" />
            <span>Human Biology Multi-Tier Assessment & Testing Engine</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowInstantExplanation(!showInstantExplanation)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition border cursor-pointer ${
                showInstantExplanation
                  ? 'bg-[#20D5C2]/15 text-[#20D5C2] border-[#20D5C2]/30'
                  : 'bg-[#101B2B] text-[#71839A] border-white/[0.06]'
              }`}
            >
              Mode: {showInstantExplanation ? 'Learning Drill (Instant Feedback)' : 'Exam Simulator'}
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Assessments & Examination Center
        </h1>
        <p className="text-sm text-[#A5B4C7] leading-relaxed max-w-3xl">
          Evaluate your understanding across foundational undergraduate biology, advanced conceptual mechanics, clinical case vignettes, and NEET competitive examination questions.
        </p>

        {/* Filters */}
        <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center gap-3">
          {/* Tier Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-[#71839A] font-medium font-mono uppercase">Tier:</span>
            <select
              value={selectedTier}
              onChange={e => {
                setSelectedTier(e.target.value);
                handleResetExam();
              }}
              className="bg-[#070B14] text-slate-200 text-xs rounded-lg px-2.5 py-1.5 border border-white/[0.08] focus:outline-none focus:border-[#20D5C2]"
            >
              <option value="all">All Difficulty Tiers</option>
              <option value="foundational">Foundational / Undergraduate</option>
              <option value="advanced">Advanced Conceptual & Mechanistic</option>
              <option value="clinical">Clinical & Pathological Vignettes</option>
              <option value="neet">NEET Competitive Medical Focus</option>
            </select>
          </div>

          {/* Discipline Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-[#71839A] font-medium font-mono uppercase">Discipline:</span>
            <select
              value={selectedDiscipline}
              onChange={e => {
                setSelectedDiscipline(e.target.value);
                handleResetExam();
              }}
              className="bg-[#070B14] text-slate-200 text-xs rounded-lg px-2.5 py-1.5 border border-white/[0.08] focus:outline-none focus:border-[#20D5C2] max-w-[200px]"
            >
              <option value="all">Mixed (All Disciplines)</option>
              {HUMAN_BIOLOGY_DISCIPLINES.map(d => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <span className="text-xs text-[#20D5C2] font-mono ml-auto">
            {totalQuestions} Questions Available
          </span>
        </div>
      </div>

      {/* Main Testing View */}
      {totalQuestions === 0 ? (
        <div className="p-12 text-center bg-[#0b1021]/80 border border-slate-800 rounded-3xl space-y-3">
          <HelpCircle className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-200">No questions match the selected filters</h3>
          <p className="text-xs text-slate-400">Try changing the difficulty tier or selecting "All Disciplines".</p>
          <button
            onClick={() => {
              setSelectedTier('all');
              setSelectedDiscipline('all');
            }}
            className="px-4 py-2 bg-cyan-600 rounded-lg text-xs font-bold text-white hover:bg-cyan-500 transition"
          >
            Reset Filters
          </button>
        </div>
      ) : isExamCompleted ? (
        /* Results Summary Screen */
        <div className="bg-[#0b1021]/90 border border-cyan-900/50 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 flex items-center justify-center mx-auto shadow-lg">
            <Award className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-extrabold text-white">Assessment Complete!</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Performance breakdown across {selectedTier === 'all' ? 'mixed disciplines' : selectedTier} questions:
            </p>
          </div>

          <div className="max-w-md mx-auto bg-slate-950/80 border border-slate-800 rounded-2xl p-6 grid grid-cols-3 gap-4">
            <div>
              <div className="text-2xl font-bold text-cyan-400 font-mono">{totalQuestions}</div>
              <div className="text-[11px] text-slate-400 font-medium">Total Questions</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-emerald-400 font-mono">{calculateScore()}</div>
              <div className="text-[11px] text-slate-400 font-medium">Correct</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-indigo-400 font-mono">
                {Math.round((calculateScore() / totalQuestions) * 100)}%
              </div>
              <div className="text-[11px] text-slate-400 font-medium">Score</div>
            </div>
          </div>

          <div className="flex justify-center gap-3">
            <button
              onClick={handleResetExam}
              className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs sm:text-sm font-bold flex items-center gap-2 transition"
            >
              <RotateCcw className="w-4 h-4" /> Retake Assessment
            </button>
          </div>
        </div>
      ) : (
        /* Active Question Card */
        <div className="surface-solid-secondary border border-white/[0.08] rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          {/* Progress Header */}
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold font-mono text-[#20D5C2]">
                QUESTION {activeQuestionIndex + 1} OF {totalQuestions}
              </span>
              <span className="uppercase font-mono px-2 py-0.5 rounded bg-[#101B2B] text-slate-300 border border-white/[0.06] text-[10px]">
                {activeQuestion.tier}
              </span>
              <span className="text-[#71839A] font-mono hidden sm:inline">
                • {activeQuestion.disciplineName}
              </span>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-[#71839A]">
              <Clock className="w-3.5 h-3.5 text-[#20D5C2]" /> Untimed Mode
            </div>
          </div>

          {/* Question Text */}
          <div className="space-y-4">
            <h3 className="text-base sm:text-lg font-semibold text-white leading-relaxed">
              {activeQuestion.question}
            </h3>

            {activeQuestion.sourceExam && (
              <span className="inline-block text-[11px] font-mono text-[#A5B4C7] bg-[#101B2B] px-2.5 py-1 rounded-md border border-white/[0.08]">
                Source: {activeQuestion.sourceExam}
              </span>
            )}
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {activeQuestion.options.map((opt, optIdx) => {
              const selectedAnswer = userAnswers[activeQuestionIndex];
              const isAnswered = selectedAnswer !== undefined;
              const isCorrect = optIdx === activeQuestion.correctIndex;
              const isSelected = selectedAnswer === optIdx;

              let btnStyle = 'surface-solid-elevated border-white/[0.08] text-slate-200 hover:bg-[#152337]';
              if (isAnswered && showInstantExplanation) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-950/80 border-emerald-500/60 text-emerald-200 font-semibold';
                } else if (isSelected) {
                  btnStyle = 'bg-rose-950/80 border-rose-500/60 text-rose-200';
                }
              } else if (isSelected) {
                btnStyle = 'bg-[#152337] border-[#20D5C2]/50 text-white font-semibold';
              }

              return (
                <button
                  key={optIdx}
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition flex items-center justify-between cursor-pointer ${btnStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-[#070B14] border border-white/[0.1] flex items-center justify-center font-mono font-bold text-xs text-[#A5B4C7] shrink-0">
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span>{opt}</span>
                  </div>

                  {isAnswered && showInstantExplanation && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />
                  )}
                  {isAnswered && showInstantExplanation && isSelected && !isCorrect && (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation Box (in Learning Drill Mode) */}
          {userAnswers[activeQuestionIndex] !== undefined && showInstantExplanation && (
            <div className="p-4 rounded-xl surface-solid-elevated border border-white/[0.08] space-y-2 text-xs sm:text-sm leading-relaxed">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#20D5C2] flex items-center gap-1.5 uppercase font-mono text-[11px] tracking-wider">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#20D5C2]" /> Scientific Rationale:
                </span>
                <div className="flex items-center gap-2">
                  {onOpenLesson && (
                    <button
                      onClick={() => onOpenLesson('lesson-action-potential')}
                      className="text-xs text-[#20D5C2] hover:underline flex items-center gap-1 font-medium cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" /> Lesson
                    </button>
                  )}
                  <button
                    onClick={() =>
                      onAskAiTutor(
                        `Explain the reasoning for this question in detail: "${activeQuestion.question}" Answer: ${activeQuestion.options[activeQuestion.correctIndex]}`,
                        activeQuestion.disciplineId
                      )
                    }
                    className="text-xs text-[#20D5C2] hover:underline flex items-center gap-1 font-medium cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Ask AI Tutor
                  </button>
                </div>
              </div>
              <p className="text-[#A5B4C7] leading-relaxed">{activeQuestion.explanation}</p>
            </div>
          )}

          {/* Bottom Actions Bar */}
          <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
            <button
              onClick={() => setActiveQuestionIndex(prev => Math.max(0, prev - 1))}
              disabled={activeQuestionIndex === 0}
              className="px-4 py-2 rounded-xl bg-[#0A1220] hover:bg-[#101B2B] disabled:opacity-30 text-slate-300 border border-white/[0.08] text-xs font-medium transition cursor-pointer"
            >
              Previous
            </button>

            <button
              onClick={handleNext}
              disabled={userAnswers[activeQuestionIndex] === undefined}
              className="px-5 py-2.5 rounded-xl bg-[#20D5C2] hover:bg-[#1bbba9] disabled:opacity-40 text-[#070B14] font-semibold text-xs sm:text-sm transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>{activeQuestionIndex === totalQuestions - 1 ? 'Finish Exam' : 'Next Question'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
