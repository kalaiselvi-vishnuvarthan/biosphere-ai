import { useState } from 'react';
import { Sidebar, type NavRoute } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { GlobalSearchModal } from './components/layout/GlobalSearchModal';
import { DashboardHome } from './components/dashboard/DashboardHome';
import { IntegratedLearningWorkspace } from './components/workspace/IntegratedLearningWorkspace';
import { DisciplinesHub } from './components/curriculum/DisciplinesHub';
import { SubjectLessonView } from './components/curriculum/SubjectLessonView';
import { KnowledgeGraphExplorer } from './components/knowledge/KnowledgeGraphExplorer';
import { AssessmentCenter } from './components/assessment/AssessmentCenter';
import { TopicList } from './components/library/TopicList';
import { LessonView } from './components/library/LessonView';
import { AiTutorChat } from './components/tutor/AiTutorChat';
import { LearningDashboard } from './components/progress/LearningDashboard';
import { SettingsView } from './components/settings/SettingsView';
import { AuthModal } from './components/auth/AuthModal';
import { OtpVerificationView } from './components/auth/OtpVerificationView';
import { LearningLabRoot } from './components/learning-lab/LearningLabRoot';
import { BIOLOGY_TOPICS } from './data/biologyTopics';
import { COMPREHENSIVE_LESSONS } from './data/humanBiologyCurriculum';
import type { LibraryTopic } from './types/library';
import type { ComprehensiveLesson } from './types/curriculum';

export function App() {
  const getInitialRoute = (): NavRoute => {
    try {
      const hash = window.location.hash.replace('#', '');
      const searchParams = new URLSearchParams(window.location.search);
      const routeParam = searchParams.get('route') || searchParams.get('tab');
      const path = window.location.pathname;

      if (routeParam === 'learning-lab' || hash.includes('learning-lab') || hash.includes('model-library') || path.includes('learning-lab') || path.includes('model-library')) {
        return 'learning-lab';
      }
      if (hash === 'library' || routeParam === 'library') return 'library';
      if (hash === '3d-ai' || routeParam === '3d-ai') return '3d-ai';
      if (hash === 'ai' || routeParam === 'ai' || hash === 'ai-chat' || routeParam === 'ai-chat') return 'ai';
    } catch (e) {}
    return '3d-only';
  };

  const [currentRoute, setCurrentRoute] = useState<NavRoute>(getInitialRoute);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register' | 'forgot_password'>('login');
  const [otpConfig, setOtpConfig] = useState<{ email: string; mode: 'register' | 'reset'; devOtp?: string }>({ email: '', mode: 'register' });
  const [selectedTopic, setSelectedTopic] = useState<LibraryTopic | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<ComprehensiveLesson | null>(null);
  const [selectedKnowledgeEntityId, setSelectedKnowledgeEntityId] = useState<string | undefined>(undefined);
  const [tutorInitialPrompt, setTutorInitialPrompt] = useState<string>('');
  const [tutorDisciplineId, setTutorDisciplineId] = useState<string>('central');
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const handleNavigate = (route: NavRoute, payload?: any) => {
    setCurrentRoute(route);

    if (route === 'otp') {
      window.location.hash = 'otp';
      const pendingEmail = localStorage.getItem('biosphere_pending_otp_email');
      const pendingDevOtp = localStorage.getItem('biosphere_pending_dev_otp');
      if (pendingEmail && !otpConfig.email) {
        setOtpConfig(prev => ({
          ...prev,
          email: pendingEmail,
          devOtp: pendingDevOtp || prev.devOtp
        }));
      }
    } else if (window.location.hash === '#otp') {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    if (route === 'curriculum') {
      if (payload?.lessonId) {
        const les = COMPREHENSIVE_LESSONS.find(l => l.id === payload.lessonId);
        if (les) setSelectedLesson(les);
      } else {
        setSelectedLesson(null);
      }
    }

    if (route === 'knowledge' && payload?.entityId) {
      setSelectedKnowledgeEntityId(payload.entityId);
    }

    if (route === 'library' && payload?.topicId) {
      const topic = BIOLOGY_TOPICS.find(t => t.id === payload.topicId);
      if (topic) setSelectedTopic(topic);
    }

    if (route === 'tutor') {
      if (payload?.prompt) setTutorInitialPrompt(payload.prompt);
      if (payload?.disciplineId) setTutorDisciplineId(payload.disciplineId);
    }
  };

  const handleAskAiTutor = (prompt: string, disciplineId = 'central') => {
    setTutorInitialPrompt(prompt);
    setTutorDisciplineId(disciplineId);
    setCurrentRoute('3d-ai');
  };

  const handleOpen3DAnatomy = (_systemId?: string) => {
    setCurrentRoute('3d-only');
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 font-sans flex flex-col lg:flex-row overflow-x-hidden">
      <Sidebar
        currentRoute={currentRoute}
        onNavigate={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header
          currentRoute={currentRoute}
          onNavigate={handleNavigate}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenAuth={(mode = 'login') => {
            setAuthInitialMode(mode);
            setAuthModalOpen(true);
          }}
        />

        <main className="flex-1 bg-[#070B14] overflow-y-auto">
          {/* Dashboard View */}
          {currentRoute === 'dashboard' && (
            <DashboardHome onNavigate={handleNavigate} />
          )}

          {/* Complete Human Biology Curriculum (A through R) */}
          {currentRoute === 'curriculum' && (
            selectedLesson ? (
              <SubjectLessonView
                lesson={selectedLesson}
                onBack={() => setSelectedLesson(null)}
                onAskAiTutor={handleAskAiTutor}
                onOpenKnowledgeEntity={entityId => handleNavigate('knowledge', { entityId })}
              />
            ) : (
              <DisciplinesHub
                onSelectLesson={lesson => setSelectedLesson(lesson)}
                onOpenTutorForDiscipline={disciplineId => handleAskAiTutor('Introduce this discipline and summarize its foundational biological principles.', disciplineId)}
                onOpenKnowledgeGraph={entityId => handleNavigate('knowledge', { entityId })}
              />
            )
          )}

          {/* Interconnected Knowledge Graph */}
          {currentRoute === 'knowledge' && (
            <KnowledgeGraphExplorer
              initialEntityId={selectedKnowledgeEntityId}
              onAskAiTutor={handleAskAiTutor}
              onOpenLesson={lessonId => handleNavigate('curriculum', { lessonId })}
            />
          )}

          {/* Universal Assessments & Examination Center */}
          {currentRoute === 'assessment' && (
            <AssessmentCenter
              onAskAiTutor={handleAskAiTutor}
              onOpenLesson={lessonId => handleNavigate('curriculum', { lessonId })}
            />
          )}

          {/* Dedicated 3D Biology Learning Laboratory */}
          {currentRoute === 'learning-lab' && (
            <LearningLabRoot />
          )}

          {/* Primary Viewing Options: 3D + AI (Integrated) and 3D Only (Dedicated) */}
          {(currentRoute === '3d-ai' || currentRoute === '3d-only' || currentRoute === 'anatomy') && (
            <IntegratedLearningWorkspace
              viewMode={currentRoute === '3d-only' ? '3d-only' : '3d-ai'}
              initialPrompt={tutorInitialPrompt}
              initialDisciplineId={tutorDisciplineId}
              onOpenLesson={topicId => handleNavigate('library', { topicId })}
              onSwitchToAiMode={() => setCurrentRoute('3d-ai')}
              onOpenAuth={(mode = 'login') => {
                setAuthInitialMode(mode);
                setAuthModalOpen(true);
              }}
            />
          )}

          {/* Dedicated Conversational AI Tab */}
          {(currentRoute === 'ai' || currentRoute === 'tutor') && (
            <div className="h-[calc(100vh-4rem)] p-2 sm:p-3">
              <AiTutorChat
                initialPrompt={tutorInitialPrompt}
                initialDisciplineId={tutorDisciplineId}
                onOpenAuth={(mode = 'login') => {
                  setAuthInitialMode(mode);
                  setAuthModalOpen(true);
                }}
                onOpen3DWorkspace={() => setCurrentRoute('3d-ai')}
              />
            </div>
          )}

          {/* Classic Biology Library */}
          {currentRoute === 'library' && (
            selectedTopic ? (
              <LessonView
                topic={selectedTopic}
                onBack={() => setSelectedTopic(null)}
                onAskAiTutor={prompt => handleAskAiTutor(prompt, 'central')}
                onOpen3DAnatomy={handleOpen3DAnatomy}
              />
            ) : (
              <TopicList
                onSelectTopic={topic => setSelectedTopic(topic)}
                onOpen3DAnatomy={handleOpen3DAnatomy}
              />
            )
          )}

          {/* Progress Analytics */}
          {currentRoute === 'progress' && (
            <LearningDashboard
              onSelectTopic={topicId => handleNavigate('library', { topicId })}
            />
          )}

          {/* Settings View */}
          {currentRoute === 'settings' && (
            <SettingsView
              onOpenAuth={(mode = 'login') => {
                setAuthInitialMode(mode);
                setAuthModalOpen(true);
              }}
              onNavigate={(route) => handleNavigate(route)}
            />
          )}

          {/* Dedicated One-Time Passcode (OTP) Verification Page */}
          {currentRoute === 'otp' && (
            <OtpVerificationView
              initialEmail={otpConfig.email}
              initialMode={otpConfig.mode}
              initialDevOtp={otpConfig.devOtp}
              onNavigate={handleNavigate}
              onOpenAuthModal={(mode = 'login') => {
                setAuthInitialMode(mode);
                setAuthModalOpen(true);
              }}
            />
          )}
        </main>
      </div>

      <GlobalSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={handleNavigate}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authInitialMode}
        initialEmail={otpConfig.email}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}

export default App;
