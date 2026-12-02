import React, { useState, useEffect } from 'react';
import { NEET_QUESTION_BANK } from '../../data/neetQuestions';
import { BIOLOGY_TOPICS } from '../../data/biologyTopics';
import type { QuizAttempt } from '../../types/neet';
import { Award, Clock, CheckCircle2, XCircle, HelpCircle, Bookmark, RefreshCw, ChevronRight, ChevronLeft, Sparkles, Filter } from 'lucide-react';
import confetti from 'canvas-confetti';

interface NeetPracticeProps {
  onAskAiTutor: (prompt: string) => void;
  onRecordProgress: (attempt: QuizAttempt) => void;
}

export const NeetPractice: React.FC<NeetPracticeProps> = ({
  onAskAiTutor,
  onRecordProgress
}) => {
  const [selectedTopicId, setSelectedTopicId] = useState<string>('all');
  const [mode, setMode] = useState<'practice' | 'exam' | 'result'>('practice');
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [examTimeLeftSeconds, setExamTimeLeftSeconds] = useState<number>(600); // 10 min
  const [examActive, setExamActive] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const questions = selectedTopicId === 'all'
    ? NEET_QUESTION_BANK
    : NEET_QUESTION_BANK.filter(q => q.topicId === selectedTopicId);

  const currentQ = questions[activeQuestionIndex] || questions[0];

  useEffect(() => {
    let timer: any = null;
    if (mode === 'exam' && examActive && examTimeLeftSeconds > 0 && !submitted) {
      timer = setInterval(() => {
        setExamTimeLeftSeconds(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            handleSubmitExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [mode, examActive, examTimeLeftSeconds, submitted]);

  const handleSelectOption = (questionId: string, optionId: number) => {
    if (submitted && mode === 'exam') return;
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionId
    }));
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleStartExam = (durationMinutes: number) => {
    setMode('exam');
    setExamTimeLeftSeconds(durationMinutes * 60);
    setExamActive(true);
    setSubmitted(false);
    setSelectedAnswers({});
    setActiveQuestionIndex(0);
  };

  const handleSubmitExam = () => {
    setSubmitted(true);
    setExamActive(false);
    setMode('result');

    let correct = 0;
    const incorrectIds: string[] = [];
    questions.forEach(q => {
      const ans = selectedAnswers[q.id];
      if (ans === q.correctOptionId) {
        correct++;
      } else if (ans !== undefined) {
        incorrectIds.push(q.id);
      }
    });

    const accuracy = Math.round((correct / questions.length) * 100);

    if (accuracy >= 70) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }

    onRecordProgress({
      id: `attempt-${Date.now()}`,
      date: new Date().toISOString(),
      topicId: selectedTopicId,
      topicTitle: selectedTopicId === 'all' ? 'All Biology Topics' : BIOLOGY_TOPICS.find(t => t.id === selectedTopicId)?.title || 'NEET Biology',
      totalQuestions: questions.length,
      score: correct,
      accuracy,
      timeSpentSeconds: 600 - examTimeLeftSeconds,
      answers: selectedAnswers,
      incorrectQuestionIds: incorrectIds
    });
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 text-slate-100 space-y-6">
      <div className="bg-gradient-to-r from-indigo-950 via-[#0e1526] to-cyan-950 border border-indigo-500/30 rounded-2xl p-6 backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-2xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-xs font-semibold mb-2">
            <Award className="w-3.5 h-3.5" /> High-Yield NEET Biology Module
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            NEET Practice & Timed Mock Exams
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
            Topic-wise multiple choice questions with authentic NCERT explanations, timed mock test environment, and accuracy analytics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode !== 'exam' && (
            <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 pl-2 font-medium">Timed Mock:</span>
              <button
                onClick={() => handleStartExam(10)}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition"
              >
                10 Min Test
              </button>
              <button
                onClick={() => handleStartExam(20)}
                className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold transition"
              >
                20 Min Test
              </button>
            </div>
          )}

          {mode === 'exam' && (
            <div className="flex items-center gap-3 bg-slate-950 border border-cyan-500/40 px-4 py-2 rounded-xl">
              <Clock className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span className="font-mono text-lg font-bold text-cyan-300">
                {formatTimer(examTimeLeftSeconds)}
              </span>
              <button
                onClick={handleSubmitExam}
                className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg transition"
              >
                Submit Exam
              </button>
            </div>
          )}
        </div>
      </div>

      {mode !== 'exam' && (
        <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none border-b border-slate-800 pb-2">
          <Filter className="w-4 h-4 text-cyan-400 shrink-0 mr-1" />
          <button
            onClick={() => {
              setSelectedTopicId('all');
              setActiveQuestionIndex(0);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
              selectedTopicId === 'all'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            All NEET Topics ({NEET_QUESTION_BANK.length})
          </button>

          {BIOLOGY_TOPICS.map(topic => (
            <button
              key={topic.id}
              onClick={() => {
                setSelectedTopicId(topic.id);
                setActiveQuestionIndex(0);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                selectedTopicId === topic.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {topic.title}
            </button>
          ))}
        </div>
      )}

      {mode !== 'result' && currentQ && (
        <div className="bg-[#0e1526]/90 border border-slate-800 rounded-2xl p-6 backdrop-blur-md shadow-2xl space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-cyan-400 bg-cyan-950 border border-cyan-800 px-3 py-1 rounded-md font-mono">
                Q {activeQuestionIndex + 1} of {questions.length}
              </span>
              <span className="text-xs text-slate-400 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
                {currentQ.topicTitle}
              </span>
            </div>

            <button
              onClick={() => toggleBookmark(currentQ.id)}
              className={`p-2 rounded-lg border text-xs font-medium transition ${
                bookmarkedIds.has(currentQ.id)
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border-slate-800'
              }`}
              title="Bookmark question"
            >
              <Bookmark className={`w-4 h-4 ${bookmarkedIds.has(currentQ.id) ? 'fill-amber-400' : ''}`} />
            </button>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-white leading-relaxed">
            {currentQ.question}
          </h3>

          <div className="grid grid-cols-1 gap-3">
            {currentQ.options.map(opt => {
              const isSelected = selectedAnswers[currentQ.id] === opt.id;
              const isCorrect = opt.id === currentQ.correctOptionId;
              const showResult = mode === 'practice' && selectedAnswers[currentQ.id] !== undefined;

              let btnStyle = 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/80 hover:border-slate-700 text-slate-200';
              if (isSelected) {
                btnStyle = 'bg-cyan-950 border-cyan-500 text-cyan-200 shadow-md shadow-cyan-950';
              }
              if (showResult) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-950/80 border-emerald-500 text-emerald-200';
                } else if (isSelected && !isCorrect) {
                  btnStyle = 'bg-rose-950/80 border-rose-500 text-rose-200';
                }
              }

              return (
                <button
                  key={opt.id}
                  onClick={() => handleSelectOption(currentQ.id, opt.id)}
                  className={`w-full p-4 rounded-xl border text-left text-xs sm:text-sm font-medium transition flex items-center justify-between gap-3 ${btnStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full border border-slate-700 flex items-center justify-center text-xs font-mono font-bold shrink-0">
                      {String.fromCharCode(65 + opt.id)}
                    </span>
                    <span>{opt.text}</span>
                  </div>

                  {showResult && (
                    <div className="shrink-0">
                      {isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                      {isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-400" />}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {mode === 'practice' && selectedAnswers[currentQ.id] !== undefined && (
            <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-4 space-y-2 animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4" /> Explanation & NCERT Reference
                </span>
                <button
                  onClick={() =>
                    onAskAiTutor(`Explain why option ${String.fromCharCode(65 + currentQ.correctOptionId)} is the correct answer for this question: "${currentQ.question}"`)
                  }
                  className="text-[11px] text-cyan-300 hover:underline flex items-center gap-1 font-semibold"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Ask AI Tutor
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {currentQ.explanation}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setActiveQuestionIndex(prev => Math.max(0, prev - 1))}
              disabled={activeQuestionIndex === 0}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1 transition"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>

            {activeQuestionIndex < questions.length - 1 ? (
              <button
                onClick={() => setActiveQuestionIndex(prev => Math.min(questions.length - 1, prev + 1))}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition shadow-lg shadow-cyan-950"
              >
                Next Question <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmitExam}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition shadow-lg shadow-emerald-950"
              >
                Finish & View Score
              </button>
            )}
          </div>
        </div>
      )}

      {mode === 'result' && (
        <div className="bg-[#0e1526] border border-cyan-500/40 rounded-2xl p-6 sm:p-8 backdrop-blur-md shadow-2xl space-y-6 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-cyan-500/20 border border-cyan-400 mx-auto flex items-center justify-center text-cyan-300 mb-2">
            <Award className="w-8 h-8" />
          </div>

          <h2 className="text-2xl font-bold text-white">NEET Practice Session Completed</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl mx-auto">
            <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
              <div className="text-xs text-slate-400 font-medium mb-1">Score</div>
              <div className="text-2xl font-black text-cyan-300 font-mono">
                {Object.keys(selectedAnswers).filter(qId => {
                  const q = NEET_QUESTION_BANK.find(x => x.id === qId);
                  return q && selectedAnswers[qId] === q.correctOptionId;
                }).length} / {questions.length}
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
              <div className="text-xs text-slate-400 font-medium mb-1">Accuracy</div>
              <div className="text-2xl font-black text-teal-300 font-mono">
                {Math.round(
                  (Object.keys(selectedAnswers).filter(qId => {
                    const q = NEET_QUESTION_BANK.find(x => x.id === qId);
                    return q && selectedAnswers[qId] === q.correctOptionId;
                  }).length / questions.length) * 100
                )}%
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
              <div className="text-xs text-slate-400 font-medium mb-1">Time Spent</div>
              <div className="text-2xl font-black text-amber-300 font-mono">
                {formatTimer(600 - examTimeLeftSeconds)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-slate-800">
            <button
              onClick={() => {
                setMode('practice');
                setActiveQuestionIndex(0);
                setSelectedAnswers({});
              }}
              className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl flex items-center gap-2 transition"
            >
              <RefreshCw className="w-4 h-4" /> Retry Questions
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
