import React, { useState, useEffect } from 'react';
import { userDataService, type UserProfile } from '../../services/supabase';
import { dynamoDbService } from '../../services/dynamoDbService';
import { BIOLOGY_TOPICS } from '../../data/biologyTopics';
import { Award, BookOpen, TrendingUp, Clock, Flame, BarChart2 } from 'lucide-react';

interface LearningDashboardProps {
  onSelectTopic: (topicId: string) => void;
  onStartNeet?: () => void;
}

export const LearningDashboard: React.FC<LearningDashboardProps> = () => {
  const [profile, setProfile] = useState<UserProfile>(() => userDataService.getProfile());

  useEffect(() => {
    dynamoDbService.getProfile().then(p => {
      if (p) setProfile(p);
    });
  }, []);

  const totalQuizzes = profile.quizHistory.length;
  const avgAccuracy = totalQuizzes > 0
    ? Math.round(profile.quizHistory.reduce((acc, q) => acc + q.accuracy, 0) / totalQuizzes)
    : 0;

  const milestones = [
    { title: 'Biology Initiate', desc: 'Completed 1 biology lesson', earned: profile.completedLessons.length >= 1 },
    { title: 'Anatomy Scholar', desc: 'Completed 3 biology lessons', earned: profile.completedLessons.length >= 3 },
    { title: 'Quiz Master', desc: 'Attempted 5 quizzes', earned: profile.quizHistory.length >= 5 },
    { title: 'NEET Vanguard', desc: 'Achieved > 80% accuracy', earned: avgAccuracy >= 80 }
  ];

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 text-slate-100 space-y-6 animate-fade-in">
      <div className="bg-gradient-to-r from-cyan-950 via-[#0e1526] to-teal-950 border border-cyan-500/30 rounded-2xl p-6 sm:p-8 backdrop-blur-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-teal-400 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-cyan-950 shrink-0">
            {profile.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, {profile.name}!
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Personalized Learning Progress & Performance Analytics
            </p>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-amber-500/40 px-4 py-2.5 rounded-xl flex items-center gap-3 shadow-lg">
          <Flame className="w-6 h-6 text-amber-400 animate-bounce" />
          <div>
            <div className="text-xs text-amber-300 font-bold uppercase tracking-wider">Study Streak</div>
            <div className="text-lg font-black text-white font-mono">{profile.streakDays} Days Active</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0e1526] border border-slate-800 p-5 rounded-2xl backdrop-blur-md shadow-xl flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-semibold mb-1">Completed Lessons</div>
            <div className="text-2xl font-black text-cyan-300 font-mono">
              {profile.completedLessons.length} / {BIOLOGY_TOPICS.length}
            </div>
          </div>
          <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-[#0e1526] border border-slate-800 p-5 rounded-2xl backdrop-blur-md shadow-xl flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-semibold mb-1">Quizzes Taken</div>
            <div className="text-2xl font-black text-teal-300 font-mono">
              {totalQuizzes}
            </div>
          </div>
          <div className="p-3 bg-teal-500/10 rounded-xl text-teal-400">
            <BarChart2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-[#0e1526] border border-slate-800 p-5 rounded-2xl backdrop-blur-md shadow-xl flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-semibold mb-1">Average Accuracy</div>
            <div className="text-2xl font-black text-amber-300 font-mono">
              {avgAccuracy}%
            </div>
          </div>
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-[#0e1526] border border-slate-800 p-5 rounded-2xl backdrop-blur-md shadow-xl flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-semibold mb-1">Bookmarked Topics</div>
            <div className="text-2xl font-black text-rose-300 font-mono">
              {profile.bookmarkedTopics.length}
            </div>
          </div>
          <div className="p-3 bg-rose-500/10 rounded-xl text-rose-400">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#0e1526] border border-slate-800 rounded-2xl p-6 backdrop-blur-md shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" /> Recent Quiz & Exam Activity
            </h3>
          </div>

          <div className="space-y-3">
            {profile.quizHistory.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No quizzes recorded yet.
              </div>
            ) : (
              profile.quizHistory.map(q => (
                <div
                  key={q.id}
                  className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-200">{q.topicTitle}</div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {new Date(q.date).toLocaleDateString()} • {q.totalQuestions} Questions
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <div className="text-xs font-bold text-cyan-300 font-mono">
                        {q.score} / {q.totalQuestions}
                      </div>
                      <div className="text-[10px] font-semibold text-teal-400 font-mono">
                        {q.accuracy}% Accuracy
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-[#0e1526] border border-slate-800 rounded-2xl p-6 backdrop-blur-md shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <Award className="w-4 h-4 text-amber-400" /> Learning Milestones & Badges
          </h3>

          <div className="space-y-3">
            {milestones.map((m, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border flex items-center gap-3 transition ${
                  m.earned
                    ? 'bg-amber-950/30 border-amber-500/40 text-amber-200'
                    : 'bg-slate-950/40 border-slate-900 text-slate-500 opacity-60'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold ${
                    m.earned ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-600'
                  }`}
                >
                  🏆
                </div>
                <div>
                  <div className="text-xs font-bold">{m.title}</div>
                  <div className="text-[10px]">{m.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
