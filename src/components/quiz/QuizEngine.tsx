import React, { useState } from 'react';
import { BIOLOGY_TOPICS } from '../../data/biologyTopics';
import { NEET_QUESTION_BANK } from '../../data/neetQuestions';
import type { QuizAttempt } from '../../types/neet';
import { HelpCircle, Award, Play } from 'lucide-react';

interface QuizEngineProps {
  onAskAiTutor: (prompt: string) => void;
  onRecordProgress: (attempt: QuizAttempt) => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({ onRecordProgress }) => {
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [quizState, setQuizState] = useState<'config' | 'active' | 'summary'>('config');

  const [activeQuestions, setActiveQuestions] = useState<typeof NEET_QUESTION_BANK>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});

  const handleStartQuiz = () => {
    let pool = NEET_QUESTION_BANK;
    if (selectedTopic !== 'all') {
      pool = NEET_QUESTION_BANK.filter(q => q.topicId === selectedTopic);
    }
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, Math.min(questionCount, shuffled.length));

    setActiveQuestions(selected);
    setCurrentIndex(0);
    setUserAnswers({});
    setQuizState('active');
  };

  const handleAnswer = (optionId: number) => {
    const q = activeQuestions[currentIndex];
    if (!q) return;

    setUserAnswers(prev => ({ ...prev, [q.id]: optionId }));
  };

  const handleFinishQuiz = () => {
    setQuizState('summary');
    let score = 0;
    const incorrect: string[] = [];

    activeQuestions.forEach(q => {
      if (userAnswers[q.id] === q.correctOptionId) {
        score++;
      } else {
        incorrect.push(q.id);
      }
    });

    const accuracy = Math.round((score / activeQuestions.length) * 100);

    onRecordProgress({
      id: `quiz-${Date.now()}`,
      date: new Date().toISOString(),
      topicId: selectedTopic,
      topicTitle: selectedTopic === 'all' ? 'All Biology Topics' : BIOLOGY_TOPICS.find(t => t.id === selectedTopic)?.title || 'Custom Biology Quiz',
      totalQuestions: activeQuestions.length,
      score,
      accuracy,
      timeSpentSeconds: 120,
      answers: userAnswers,
      incorrectQuestionIds: incorrect
    });
  };

  const currentQ = activeQuestions[currentIndex];

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 text-slate-100 space-y-6">
      {quizState === 'config' && (
        <div className="bg-[#0e1526] border border-cyan-500/30 rounded-2xl p-6 sm:p-8 backdrop-blur-md shadow-2xl space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <div className="p-3 bg-cyan-500/20 rounded-xl border border-cyan-500/40 text-cyan-400">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Interactive Biology Quiz Generator</h2>
              <p className="text-xs text-slate-400">Test your mastery of cellular biology, anatomy, genetics, and physiology.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Select Biology Topic:</label>
              <select
                value={selectedTopic}
                onChange={e => setSelectedTopic(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl p-3 focus:outline-none focus:border-cyan-500"
              >
                <option value="all">All Biology Topics (Random Selection)</option>
                {BIOLOGY_TOPICS.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Number of Questions:</label>
              <div className="grid grid-cols-4 gap-3">
                {[5, 10, 15, 20].map(cnt => (
                  <button
                    key={cnt}
                    onClick={() => setQuestionCount(cnt)}
                    className={`py-2.5 rounded-xl border text-xs font-bold transition ${
                      questionCount === cnt
                        ? 'bg-cyan-600 border-cyan-400 text-white shadow-lg shadow-cyan-950'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {cnt} Questions
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handleStartQuiz}
            className="w-full py-3.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition shadow-xl shadow-cyan-950/60"
          >
            <Play className="w-4 h-4 fill-white" /> Start Quiz Assessment
          </button>
        </div>
      )}

      {quizState === 'active' && currentQ && (
        <div className="bg-[#0e1526] border border-slate-800 rounded-2xl p-6 backdrop-blur-md shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold text-cyan-400 font-mono">
              Question {currentIndex + 1} of {activeQuestions.length}
            </span>
            <span className="text-xs text-slate-400 bg-slate-900 px-3 py-1 rounded-md border border-slate-800">
              {currentQ.topicTitle}
            </span>
          </div>

          <h3 className="text-lg font-bold text-white leading-relaxed">{currentQ.question}</h3>

          <div className="space-y-3">
            {currentQ.options.map(opt => {
              const isSelected = userAnswers[currentQ.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => handleAnswer(opt.id)}
                  className={`w-full p-3.5 rounded-xl border text-left text-xs font-medium transition flex items-center gap-3 ${
                    isSelected
                      ? 'bg-cyan-950 border-cyan-500 text-cyan-200 shadow-md'
                      : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full border border-slate-700 flex items-center justify-center text-[10px] font-mono shrink-0">
                    {String.fromCharCode(65 + opt.id)}
                  </span>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="px-4 py-2 bg-slate-900 disabled:opacity-40 text-slate-400 text-xs font-semibold rounded-lg"
            >
              Previous
            </button>

            {currentIndex < activeQuestions.length - 1 ? (
              <button
                onClick={() => setCurrentIndex(prev => prev + 1)}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded-lg"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleFinishQuiz}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg"
              >
                Finish Quiz
              </button>
            )}
          </div>
        </div>
      )}

      {quizState === 'summary' && (
        <div className="bg-[#0e1526] border border-cyan-500/40 rounded-2xl p-6 text-center space-y-6">
          <Award className="w-12 h-12 text-cyan-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Quiz Completed!</h2>

          <div className="flex justify-center gap-4">
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="text-xs text-slate-400">Score</div>
              <div className="text-2xl font-bold text-cyan-300 font-mono">
                {activeQuestions.filter(q => userAnswers[q.id] === q.correctOptionId).length} / {activeQuestions.length}
              </div>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="text-xs text-slate-400">Accuracy</div>
              <div className="text-2xl font-bold text-teal-300 font-mono">
                {Math.round((activeQuestions.filter(q => userAnswers[q.id] === q.correctOptionId).length / activeQuestions.length) * 100)}%
              </div>
            </div>
          </div>

          <button
            onClick={() => setQuizState('config')}
            className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl"
          >
            Create Another Quiz
          </button>
        </div>
      )}
    </div>
  );
};
