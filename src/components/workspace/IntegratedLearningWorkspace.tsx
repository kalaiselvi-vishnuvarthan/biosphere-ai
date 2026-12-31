import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { AtlasData, Part, SceneState, SystemId, SkinOption } from '../../types/anatomy';
import { ANATOMY_SYSTEMS } from '../../data/anatomySystems';
import { AnatomyControls } from '../anatomy/AnatomyControls';
import { AnatomySidebar } from '../anatomy/AnatomySidebar';
import { OrganDetailCard } from '../anatomy/OrganDetailCard';
import { MicroscopicAnatomyModal } from '../anatomy/MicroscopicAnatomyModal';
import { AdaptiveVisualisationContainer } from '../anatomy/AdaptiveVisualisationContainer';
import {
  type VisualisationPlan,
  type VisualisationPanelConfig,
  type LearningMode
} from '../../services/visualisationCoordinator';
import { aiTutorService, type ChatMessage } from '../../services/aiTutor';
import { chatHistoryService, type SavedConversationSummary } from '../../services/chatHistoryService';
import { authService, type AuthState } from '../../services/authService';
import {
  formatChatSaveError,
  getChatAccountKey,
  isRegisteredChatAccount,
  isStaleConversationError,
  verifyConversationOwner,
} from '../../utils/chatAccountIsolation';
import { ScientificMarkdown } from '../common/ScientificMarkdown';
import {
  PanelRightClose,
  PanelRightOpen,
  Sparkles,
  Send,
  Plus,
  History,
  X,
  RefreshCw,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  LogIn,
  Box,
  AlertTriangle
} from 'lucide-react';

interface IntegratedLearningWorkspaceProps {
  viewMode?: '3d-ai' | '3d-only';
  initialPrompt?: string;
  initialDisciplineId?: string;
  onOpenLesson?: (topicId: string) => void;
  onSwitchToAiMode?: () => void;
  onOpenAuth?: (mode?: 'login' | 'register') => void;
}

export const IntegratedLearningWorkspace: React.FC<IntegratedLearningWorkspaceProps> = ({
  viewMode = '3d-ai',
  initialPrompt,
  initialDisciplineId = 'central',
  onOpenLesson,
  onSwitchToAiMode,
  onOpenAuth
}) => {
  // --------------------------------------------------------------------------
  // 1. Layout & Responsive State (Desktop 75% : 25% with Resizing Divider)
  // --------------------------------------------------------------------------
  const [leftWidthPercent, setLeftWidthPercent] = useState<number>(75);
  const [mobileTab, setMobileTab] = useState<'visualisation' | 'chat'>('visualisation');
  const isResizingRef = useRef(false);

  const handleMouseDownResize = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (moveEvent: MouseEvent) => {
      if (!isResizingRef.current) return;
      const totalWidth = window.innerWidth;
      const newPercent = Math.min(85, Math.max(55, (moveEvent.clientX / totalWidth) * 100));
      setLeftWidthPercent(newPercent);
    };

    const onMouseUp = () => {
      isResizingRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  // --------------------------------------------------------------------------
  // 2. 3D Anatomy State & Preservation
  // --------------------------------------------------------------------------
  const [atlas, setAtlas] = useState<AtlasData | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(
    () => viewMode === '3d-only' && (typeof window === 'undefined' || window.innerWidth >= 1024)
  );
  const [selectedPart, setSelectedPart] = useState<Part | null>(null);
  const [microscopicModalOpen, setMicroscopicModalOpen] = useState(false);
  const [activeMicroscopicSpecimenId, setActiveMicroscopicSpecimenId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (viewMode === '3d-only') {
      setSidebarOpen(typeof window === 'undefined' ? true : window.innerWidth >= 1024);
    }
  }, [viewMode]);

  const defaultVisibleSystems = ANATOMY_SYSTEMS.map(s => s.id);

  const [sceneState, setSceneState] = useState<SceneState>({
    explode: 0,
    opacity: 1.0,
    visibleSystems: defaultVisibleSystems,
    hiddenPartIds: new Set<string>(),
    selectedPartId: null,
    isolatedPartId: null,
    cameraView: 'perspective',
    autoRotate: false,
    wireframe: false,
    reproductiveSex: 'male'
  });

  // --------------------------------------------------------------------------
  // 3. Learning Mode & Multi-Panel Visualisation Coordination
  // --------------------------------------------------------------------------
  const [learningMode, setLearningMode] = useState<LearningMode>('basic');
  const [activePanels, setActivePanels] = useState<VisualisationPanelConfig[]>([
    {
      id: 'initial-whole-body',
      title: 'Level 1: Whole-Body Human Anatomy',
      level: 1,
      type: '3d-canvas',
      viewingPreset: 'normal',
      reason: 'General whole-body biological orientation.',
      is3dSupported: true,
      technologyDescription: 'Interactive 3D Anatomy Model'
    }
  ]);
  const [activeTopic, setActiveTopic] = useState<string>('Human Biology Overview');
  const [suggestedFollowUps, setSuggestedFollowUps] = useState<string[]>([
    'How does insulin regulate blood sugar across the whole body?',
    'Where is the heart and how does blood circulate?',
    'Explain the microscopic filtration barrier of the kidney.',
    'Compare arteries and veins.'
  ]);

  // --------------------------------------------------------------------------
  // 4. AI Chat & Conversation Persistence State (Turso DB 3 Shards)
  // --------------------------------------------------------------------------
  const [authState, setAuthState] = useState<AuthState>(authService.getState());
  useEffect(() => authService.subscribe(state => setAuthState(state)), []);

  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyList, setHistoryList] = useState<SavedConversationSummary[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [chatSaveError, setChatSaveError] = useState<string | null>(null);
  const [mcqSelections, setMcqSelections] = useState<Record<string, number>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const accountKey = getChatAccountKey(authState);
  const isRegisteredUser = isRegisteredChatAccount(authState);
  const activeAccountUserId = authState.user?.userId || null;
  const activeAccountKeyRef = useRef<string>(accountKey);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(prev => (prev === msg ? null : prev)), 3200);
  }, []);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  // Reset account-specific chat state on account switch, login, logout, or guest change
  useEffect(() => {
    activeAccountKeyRef.current = accountKey;
    setCurrentConversationId(null);
    setMessages([]);
    setInputQuery('');
    setHistoryList([]);
    setHistoryOpen(false);
    setChatSaveError(null);
    setMcqSelections({});
  }, [accountKey]);

  // Load chat history from Turso Database 3
  const loadHistory = useCallback(async () => {
    const requestKey = accountKey;
    const expectedUserId = activeAccountUserId;
    if (!isRegisteredUser) {
      setHistoryList([]);
      setLoadingHistory(false);
      return;
    }
    setLoadingHistory(true);
    try {
      const convs = await chatHistoryService.listConversations();
      if (activeAccountKeyRef.current !== requestKey) return;
      setHistoryList(convs.filter(c => verifyConversationOwner(c, expectedUserId)));
    } catch (err: any) {
      if (activeAccountKeyRef.current !== requestKey) return;
      console.warn('[IntegratedWorkspace] History load failed:', err.message);
    } finally {
      if (activeAccountKeyRef.current === requestKey) {
        setLoadingHistory(false);
      }
    }
  }, [accountKey, isRegisteredUser, activeAccountUserId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Auto-resize composer textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  }, [inputQuery]);

  // --------------------------------------------------------------------------
  // 5. 3D Viewer Handlers
  // --------------------------------------------------------------------------
  const handleAtlasLoaded = (newAtlas: AtlasData) => {
    setAtlas(newAtlas);
    if (selectedPart) {
      const exists = newAtlas.parts.some(p => p.id === selectedPart.id);
      if (!exists) {
        setSelectedPart(null);
        setSceneState(prev => ({
          ...prev,
          selectedPartId: null,
          isolatedPartId: null,
          hiddenPartIds: new Set<string>()
        }));
      }
    }
  };

  const handleSelectPart = (part: Part | null) => {
    setSelectedPart(part);
    setSceneState(prev => ({
      ...prev,
      selectedPartId: part ? part.id : null
    }));
  };

  const handleToggleSystem = (systemId: SystemId) => {
    setSceneState(prev => {
      const exists = prev.visibleSystems.includes(systemId);
      const nextSystems = exists
        ? prev.visibleSystems.filter(s => s !== systemId)
        : [...prev.visibleSystems, systemId];
      let nextSkinOption = prev.skinOption;
      if (systemId === 'integumentary') {
        nextSkinOption = exists ? 'removed' : (prev.opacity < 0.99 ? 'transparent' : 'normal');
      }
      return { ...prev, visibleSystems: nextSystems, skinOption: nextSkinOption };
    });
  };

  const handleSelectSkinOption = (option: SkinOption) => {
    setSceneState(prev => {
      let nextOpacity = prev.opacity;
      let nextSystems = [...prev.visibleSystems];

      if (option === 'removed') {
        nextSystems = nextSystems.filter(s => s !== 'integumentary');
      } else if (option === 'transparent') {
        if (!nextSystems.includes('integumentary')) {
          nextSystems.push('integumentary');
        }
        nextOpacity = prev.opacity < 0.99 && prev.opacity > 0.05 ? prev.opacity : 0.40;
      } else if (option === 'normal') {
        if (!nextSystems.includes('integumentary')) {
          nextSystems.push('integumentary');
        }
        nextOpacity = 1.0;
      }

      return {
        ...prev,
        skinOption: option,
        opacity: nextOpacity,
        visibleSystems: nextSystems
      };
    });
  };

  const handleToggleVisceralGroup = () => {
    const visceralIds: SystemId[] = [
      'cardiac',
      'respiratory',
      'digestive',
      'urinary',
      'reproductive',
      'endocrine'
    ];
    setSceneState(prev => {
      const allActive = visceralIds.every(s => prev.visibleSystems.includes(s));
      let nextSystems: SystemId[];
      if (allActive) {
        nextSystems = prev.visibleSystems.filter(s => !visceralIds.includes(s));
      } else {
        const set = new Set(prev.visibleSystems);
        visceralIds.forEach(s => set.add(s));
        nextSystems = Array.from(set);
      }
      return { ...prev, visibleSystems: nextSystems };
    });
  };

  const handleTogglePartVisibility = (partId: string) => {
    setSceneState(prev => {
      const nextHidden = new Set(prev.hiddenPartIds);
      if (nextHidden.has(partId)) nextHidden.delete(partId);
      else nextHidden.add(partId);
      return { ...prev, hiddenPartIds: nextHidden };
    });
  };

  const handleReset = () => {
    setSceneState(prev => ({
      ...prev,
      explode: 0,
      opacity: 1.0,
      isolatedPartId: null,
      selectedPartId: null,
      hiddenPartIds: new Set<string>(),
      cameraView: 'front',
      autoRotate: false,
      wireframe: false,
      visibleSystems: defaultVisibleSystems,
      cameraResetTrigger: (prev.cameraResetTrigger || 0) + 1
    }));
    setSelectedPart(null);
  };

  const handleIsolate = () => {
    if (selectedPart) {
      setSceneState(prev => ({ ...prev, isolatedPartId: selectedPart.id }));
    }
  };

  const handleRestore = () => {
    setSceneState(prev => ({
      ...prev,
      isolatedPartId: null,
      hiddenPartIds: new Set<string>(),
      visibleSystems: defaultVisibleSystems
    }));
  };

  const handleUpdateSceneState = (updater: (prev: SceneState) => SceneState) => {
    setSceneState(prev => {
      const next = updater(prev);
      if (next.selectedPartId === null) setSelectedPart(null);
      if (next.reproductiveSex !== prev.reproductiveSex) {
        setSelectedPart(null);
        setAtlas(null);
        return {
          ...next,
          selectedPartId: null,
          isolatedPartId: null,
          hiddenPartIds: new Set<string>()
        };
      }
      return next;
    });
  };

  // --------------------------------------------------------------------------
  // 6. Synchronising Chat with Visualisation Execution
  // --------------------------------------------------------------------------
  const executeVisualisationPlan = (plan: VisualisationPlan) => {
    setActiveTopic(plan.topic);
    setActivePanels(plan.panels);
    if (plan.suggestedFollowUps && plan.suggestedFollowUps.length > 0) {
      setSuggestedFollowUps(plan.suggestedFollowUps);
    }

    // Apply system or preset to the 3D scene state if applicable
    if (plan.targetSystem) {
      setSceneState(prev => ({
        ...prev,
        visibleSystems: [plan.targetSystem!]
      }));
    } else if (plan.primaryLevel === 1) {
      setSceneState(prev => ({
        ...prev,
        visibleSystems: defaultVisibleSystems
      }));
    }

    // If an organ was selected
    if (plan.targetStructure && atlas) {
      const foundPart = atlas.parts.find(p =>
        p.name.toLowerCase().includes(plan.targetStructure!.toLowerCase())
      );
      if (foundPart) {
        setSelectedPart(foundPart);
        setSceneState(prev => ({ ...prev, selectedPartId: foundPart.id }));
      }
    }
  };

  // Send message and process AI reply + 3D update
  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || loading) return;

    const userMessageId = `msg-user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMessageId,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      learningMode
    };

    const requestKey = accountKey;
    const expectedUserId = authState.user?.userId;
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputQuery('');
    setChatSaveError(null);
    setLoading(true);
    setTimeout(() => scrollToBottom('smooth'), 40);

    let activeConvId = currentConversationId;

    // Persist user query to Turso Database 3
    if (isRegisteredChatAccount(authState)) {
      try {
        if (!activeConvId) {
          const newTitle = query.slice(0, 48).replace(/[\r\n]+/g, ' ').trim();
          const createdConv = await chatHistoryService.createConversation({
            title: newTitle,
            initialMessage: {
              messageId: userMessageId,
              role: 'user',
              content: query,
              metadata: { learningMode }
            }
          });
          if (activeAccountKeyRef.current !== requestKey) return;
          if (verifyConversationOwner(createdConv, expectedUserId)) {
            activeConvId = createdConv.conversationId;
            setCurrentConversationId(activeConvId);
            setHistoryList(prev => [
              {
                conversationId: createdConv.conversationId,
                userId: createdConv.userId,
                title: createdConv.title,
                createdAt: createdConv.createdAt,
                updatedAt: createdConv.updatedAt,
                lastMessagePreview: createdConv.lastMessagePreview
              },
              ...prev.filter(c => c.conversationId !== createdConv.conversationId)
            ]);
          }
        } else {
          await chatHistoryService.appendMessage(activeConvId, {
            messageId: userMessageId,
            role: 'user',
            content: query,
            metadata: { learningMode }
          });
        }
      } catch (dbErr: any) {
        if (activeAccountKeyRef.current !== requestKey) return;
        const stale = isStaleConversationError(dbErr);
        if (stale) {
          activeConvId = null;
          setCurrentConversationId(null);
          void loadHistory();
        }
        const errMsg = formatChatSaveError(dbErr, stale);
        setChatSaveError(errMsg);
        showToast(errMsg);
        console.warn('[IntegratedWorkspace] Could not persist message:', dbErr.message);
      }
    }

    // Call AI Tutor with conversation history and learning mode
    try {
      const priorHistory = messages.map(m => ({
        sender: m.sender,
        text: m.text
      }));

      const lastPlan = messages[messages.length - 1]?.visualisationPlan;

      const tutorReply = await aiTutorService.sendQuery(query, {
        disciplineId: initialDisciplineId,
        learningMode,
        context: {
          lastTopic: activeTopic,
          lastLevel: lastPlan?.primaryLevel || 1,
          lastOrganId: selectedPart?.id,
          lastSystemId: selectedPart?.system,
          learningMode
        },
        history: priorHistory
      });

      if (activeAccountKeyRef.current !== requestKey) return;

      setMessages(prev => [...prev, tutorReply]);
      setTimeout(() => scrollToBottom('smooth'), 50);

      // Execute AI-driven 3D visualisation update
      if (tutorReply.visualisationPlan) {
        executeVisualisationPlan(tutorReply.visualisationPlan);
      }

      // Persist assistant message to Database 3
      if (isRegisteredChatAccount(authState) && activeConvId) {
        try {
          await chatHistoryService.appendMessage(activeConvId, {
            messageId: tutorReply.id,
            role: 'assistant',
            content: tutorReply.text,
            metadata: {
              learningMode: tutorReply.learningMode,
              citations: tutorReply.citations,
              isVerifiedKnowledge: tutorReply.isVerifiedKnowledge
            }
          });
          if (activeAccountKeyRef.current === requestKey) {
            loadHistory();
          }
        } catch (dbErr: any) {
          if (activeAccountKeyRef.current !== requestKey) return;
          const stale = isStaleConversationError(dbErr);
          if (stale) {
            setCurrentConversationId(null);
            void loadHistory();
          }
          const errMsg = formatChatSaveError(dbErr, stale);
          setChatSaveError(errMsg);
          showToast(errMsg);
          console.warn('[IntegratedWorkspace] Assistant persistence error:', dbErr.message);
        }
      }
    } catch (err: any) {
      if (activeAccountKeyRef.current !== requestKey) return;
      console.error('[IntegratedWorkspace] Query error:', err);
      showToast(`Error: ${err.message}`);
    } finally {
      if (activeAccountKeyRef.current === requestKey) {
        setLoading(false);
      }
    }
  };

  // Start fresh conversation
  const handleStartNewChat = () => {
    setCurrentConversationId(null);
    setMessages([]);
    setInputQuery('');
    setChatSaveError(null);
    showToast('Started new conversation');
  };

  // Resume previous conversation
  const handleSelectConversation = async (convId: string) => {
    if (convId === currentConversationId) return;
    const requestKey = accountKey;
    const expectedUserId = authState.user?.userId;
    setLoading(true);
    setChatSaveError(null);
    try {
      const result = await chatHistoryService.getConversation(convId);
      if (activeAccountKeyRef.current !== requestKey) return;
      if (result && verifyConversationOwner(result.conversation, expectedUserId)) {
        setCurrentConversationId(result.conversation.conversationId);
        const loaded: ChatMessage[] = result.messages.map(m => ({
          id: m.messageId,
          sender: m.role === 'user' ? 'user' : 'tutor',
          text: m.content,
          timestamp: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          learningMode: m.metadata?.learningMode || 'basic',
          citations: m.metadata?.citations
        }));
        setMessages(loaded);
        setHistoryOpen(false);
        setTimeout(() => scrollToBottom('auto'), 50);
      } else if (result === null) {
        setCurrentConversationId(null);
        showToast('Conversation was not found for this account.');
      }
    } catch (err: any) {
      if (activeAccountKeyRef.current !== requestKey) return;
      showToast(`Error loading chat: ${err.message}`);
    } finally {
      if (activeAccountKeyRef.current === requestKey) {
        setLoading(false);
      }
    }
  };

  // Initial prompt trigger if provided
  useEffect(() => {
    if (initialPrompt && messages.length === 0) {
      handleSendMessage(initialPrompt);
    }
  }, [initialPrompt]);

  return (
    <div className="flex flex-col h-viewport-app bg-[#070B14] text-slate-100 overflow-hidden">
      {/* Mobile Tab Switcher (Only in 3D + AI mode) */}
      {viewMode === '3d-ai' && (
        <div className="flex lg:hidden bg-[#0A1220] border-b border-white/[0.08] p-1.5 shrink-0 gap-1.5">
          <button
            onClick={() => setMobileTab('visualisation')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-2 cursor-pointer ${
              mobileTab === 'visualisation'
                ? 'bg-[#101B2B] text-white border border-white/[0.1]'
                : 'text-[#71839A] hover:text-white'
            }`}
          >
            <Box className="w-4 h-4 text-[#20D5C2]" />
            <span>3D Anatomy ({activePanels.length} Views)</span>
          </button>
          <button
            onClick={() => setMobileTab('chat')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-2 cursor-pointer ${
              mobileTab === 'chat'
                ? 'bg-[#101B2B] text-white border border-white/[0.1]'
                : 'text-[#71839A] hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#20D5C2]" />
            <span>AI Tutor</span>
            {messages.length > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#20D5C2]" />
            )}
          </button>
        </div>
      )}

      {/* Main Workspace: 75% Left (3D Viewer) & 25% Right (AI Chat) in 3D+AI, or 100% in 3D Only */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* ================================================================= */}
        {/* 3D VIEWER: Dedicated 3D Toolbar, Multi-Panel Canvas, Anatomy Systems */}
        {/* ================================================================= */}
        <div
          style={{ '--pane-width': viewMode === '3d-only' ? '100%' : `${leftWidthPercent}%` } as React.CSSProperties}
          className={`workspace-split-pane h-full flex flex-col p-2 sm:p-3 gap-2 overflow-hidden transition-all duration-75 ${
            viewMode === '3d-only' || mobileTab === 'visualisation' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Top Preserved Dedicated 3D Navigation Bar */}
          <AnatomyControls
            sceneState={sceneState}
            onUpdateState={handleUpdateSceneState}
            onReset={handleReset}
            onIsolate={handleIsolate}
            onRestore={handleRestore}
            onOpenMicroscopicView={() => {
              setActiveMicroscopicSpecimenId(undefined);
              setMicroscopicModalOpen(true);
            }}
            selectedPartName={selectedPart?.name}
          />

          {/* Visualization Area + Collapsible Anatomy Sidebar */}
          <div className="flex-1 flex gap-2 relative overflow-hidden">
            {/* Adaptive 1, 2, 3, or 4 Panel Container */}
            <div className="flex-1 relative overflow-hidden rounded-xl">
              <AdaptiveVisualisationContainer
                panels={activePanels}
                sceneState={sceneState}
                onSelectPart={handleSelectPart}
                onAtlasLoaded={handleAtlasLoaded}
                selectedPart={selectedPart}
                onOpenMicroscopicModal={specimenId => {
                  setActiveMicroscopicSpecimenId(specimenId);
                  setMicroscopicModalOpen(true);
                }}
              />

              {/* Structure List Floating Toggle Button */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="absolute top-4 right-4 z-20 px-3 py-1.5 bg-[#070B14]/85 hover:bg-[#101B2B] text-slate-200 border border-white/[0.12] rounded-xl shadow-lg backdrop-blur-md transition flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                title={sidebarOpen ? 'Hide Structure List' : 'Show Structure List'}
              >
                {sidebarOpen ? <PanelRightClose className="w-4 h-4 text-[#20D5C2]" /> : <PanelRightOpen className="w-4 h-4 text-[#20D5C2]" />}
                <span>{sidebarOpen ? 'Hide Panel' : 'Anatomy Panel'}</span>
              </button>

              {/* Selected Organ Popover Card */}
              {selectedPart && (
                <div className="absolute bottom-3 left-3 right-3 sm:right-auto z-30 max-w-sm">
                  <OrganDetailCard
                    part={selectedPart}
                    onClose={() => handleSelectPart(null)}
                    onAskAiTutor={prompt => handleSendMessage(prompt)}
                    onOpenLesson={onOpenLesson}
                    onOpenMicroscopicView={specimenId => {
                      setActiveMicroscopicSpecimenId(specimenId);
                      setMicroscopicModalOpen(true);
                    }}
                  />
                </div>
              )}
            </div>

            {/* Collapsible Preserved Anatomy Sidebar (Overlay drawer on < lg, inline on lg+) */}
            {sidebarOpen && (
              <>
                <div
                  className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-30 lg:hidden"
                  onClick={() => setSidebarOpen(false)}
                  aria-hidden="true"
                />
                <div className="fixed inset-y-0 right-0 z-40 w-[min(20rem,88vw)] h-full p-2 pt-16 bg-[#070B14]/95 border-l border-white/[0.08] lg:static lg:w-80 lg:p-0 lg:bg-transparent lg:border-l-0 shrink-0 flex flex-col transition-all duration-300 lg:z-20">
                  <div className="flex items-center justify-between pb-2 mb-1 border-b border-white/[0.08] lg:hidden">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#20D5C2]">
                      Systems & Structures
                    </span>
                    <button
                      type="button"
                      onClick={() => setSidebarOpen(false)}
                      className="p-1.5 rounded-lg bg-[#0A1220] text-slate-300 hover:text-white border border-white/[0.08]"
                      aria-label="Close Anatomy Panel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex-1 min-h-0">
                    <AnatomySidebar
                      atlas={atlas}
                      visibleSystems={sceneState.visibleSystems}
                      hiddenPartIds={sceneState.hiddenPartIds}
                      selectedPartId={sceneState.selectedPartId}
                      skinOption={sceneState.skinOption}
                      skinOpacity={sceneState.opacity}
                      onSelectSkinOption={handleSelectSkinOption}
                      onToggleSystem={handleToggleSystem}
                      onTogglePartVisibility={handleTogglePartVisibility}
                      onSelectPart={handleSelectPart}
                      onSelectAllSystems={() =>
                        setSceneState(prev => ({ ...prev, visibleSystems: defaultVisibleSystems }))
                      }
                      onDeselectAllSystems={() =>
                        setSceneState(prev => ({ ...prev, visibleSystems: [] }))
                      }
                      onToggleVisceralGroup={handleToggleVisceralGroup}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Resizable Splitter Handle (Desktop, only in 3D + AI) */}
        {viewMode === '3d-ai' && (
          <div
            onMouseDown={handleMouseDownResize}
            onDoubleClick={() => setLeftWidthPercent(75)}
            className="hidden lg:flex w-1.5 bg-[#070B14] hover:bg-[#20D5C2]/40 cursor-col-resize items-center justify-center transition border-x border-white/[0.06] group"
            title="Drag to resize workspace (Double click to reset to 75:25)"
          >
            <div className="w-0.5 h-8 bg-[#71839A]/40 group-hover:bg-[#20D5C2] rounded transition" />
          </div>
        )}

        {/* ================================================================= */}
        {/* RIGHT 25%: AI Tutor Chat Panel Synchronised with Visualisation */}
        {/* ================================================================= */}
        {viewMode === '3d-ai' && (
          <div
            style={{ '--pane-width': `${100 - leftWidthPercent}%` } as React.CSSProperties}
            className={`workspace-split-pane h-full flex flex-col bg-[#0A1220] border-l border-white/[0.08] overflow-hidden ${
              mobileTab === 'chat' ? 'w-full flex' : 'hidden lg:flex'
            }`}
          >
          {/* Chat Header: Learning Mode Selector & History Toggle */}
          <div className="p-3 bg-[#070B14] border-b border-white/[0.08] flex flex-col gap-2 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-[#101B2B] border border-white/[0.1] text-[#20D5C2]">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    BioSphere AI Tutor
                    <span className="w-1.5 h-1.5 rounded-full bg-[#20D5C2]" />
                  </h3>
                  <span className="text-[10px] text-[#71839A] font-mono">Synchronized 3D Tutor</span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={handleStartNewChat}
                  className="p-1.5 hover:bg-[#101B2B] text-[#71839A] hover:text-white rounded-lg transition cursor-pointer"
                  title="Start New Chat"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setHistoryOpen(!historyOpen)}
                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                    historyOpen
                      ? 'bg-[#101B2B] text-[#20D5C2] border border-white/[0.1]'
                      : 'hover:bg-[#101B2B] text-[#71839A] hover:text-white'
                  }`}
                  title="View Saved Chat History (Turso DB)"
                >
                  <History className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Three Selectable Learning Modes */}
            <div className="grid grid-cols-3 gap-1 bg-[#0A1220] p-1 rounded-xl border border-white/[0.08]">
              <button
                onClick={() => setLearningMode('basic')}
                className={`py-1 text-[11px] font-semibold rounded-lg transition flex items-center justify-center gap-1 cursor-pointer ${
                  learningMode === 'basic'
                    ? 'bg-[#101B2B] text-sky-300 border border-sky-500/30 shadow-sm'
                    : 'text-[#71839A] hover:text-white'
                }`}
              >
                🌱 Basic
              </button>
              <button
                onClick={() => setLearningMode('exam')}
                className={`py-1 text-[11px] font-semibold rounded-lg transition flex items-center justify-center gap-1 cursor-pointer ${
                  learningMode === 'exam'
                    ? 'bg-[#101B2B] text-rose-300 border border-rose-500/30 shadow-sm'
                    : 'text-[#71839A] hover:text-white'
                }`}
              >
                🎯 Exam Prep
              </button>
              <button
                onClick={() => setLearningMode('deep')}
                className={`py-1 text-[11px] font-semibold rounded-lg transition flex items-center justify-center gap-1 cursor-pointer ${
                  learningMode === 'deep'
                    ? 'bg-[#101B2B] text-[#20D5C2] border border-[#20D5C2]/30 shadow-sm'
                    : 'text-[#71839A] hover:text-white'
                }`}
              >
                🔬 Deep
              </button>
            </div>
          </div>

          {/* Saved History Drawer */}
          {historyOpen && (
            <div className="p-3 bg-[#070B14] border-b border-white/[0.08] flex flex-col gap-2 max-h-60 overflow-y-auto shrink-0 animate-fade-in">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                <span>Recent Conversations (Turso DB 3)</span>
                <button
                  onClick={() => setHistoryOpen(false)}
                  className="text-[#71839A] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {!authState.isAuthenticated || authState.isGuest ? (
                <div className="p-3 text-center text-xs space-y-2">
                  <p className="text-[#71839A]">Sign in to save and resume your conversations across sessions.</p>
                  {onOpenAuth && (
                    <button
                      onClick={() => onOpenAuth('login')}
                      className="px-3 py-1.5 rounded-lg bg-[#20D5C2] text-[#070B14] font-semibold text-xs flex items-center justify-center gap-1.5 mx-auto transition cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Sign In</span>
                    </button>
                  )}
                </div>
              ) : loadingHistory ? (
                <div className="flex items-center justify-center gap-2 py-4 text-xs text-[#20D5C2]">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Loading history from Turso DB...</span>
                </div>
              ) : historyList.length === 0 ? (
                <div className="text-[11px] text-[#71839A] py-3 text-center">
                  No saved conversations found on your database shard.
                </div>
              ) : (
                <div className="space-y-1">
                  {historyList.slice(0, 8).map(conv => (
                    <button
                      key={conv.conversationId}
                      onClick={() => handleSelectConversation(conv.conversationId)}
                      className={`w-full p-2 text-left text-xs rounded-lg border transition truncate block cursor-pointer ${
                        conv.conversationId === currentConversationId
                          ? 'bg-[#101B2B] border-[#20D5C2]/40 text-white'
                          : 'bg-[#070B14] border-white/[0.06] text-[#A5B4C7] hover:bg-[#101B2B]'
                      }`}
                    >
                      <div className="font-medium truncate">{conv.title}</div>
                      <div className="text-[10px] text-[#71839A]">
                        {new Date(conv.updatedAt || conv.createdAt).toLocaleDateString()}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Conversation Messages Container */}
          <div className="flex-1 p-3 overflow-y-auto space-y-3.5">
            {messages.length === 0 && (
              <div className="py-6 px-2 text-center flex flex-col items-center">
                <div className="w-9 h-9 rounded-xl bg-[#101B2B] border border-white/[0.1] text-[#20D5C2] flex items-center justify-center mb-2">
                  <Sparkles className="w-4.5 h-4.5" />
                </div>
                <h4 className="text-sm font-bold text-white">Understand Biology. Visualise Life.</h4>
                <p className="text-xs text-[#71839A] mt-1 max-w-xs leading-relaxed">
                  Ask any question. The AI automatically connects explanations with relevant 3D models and diagrams.
                </p>

                {/* Suggested prompt chips */}
                <div className="mt-4 w-full space-y-1.5 text-left">
                  <div className="text-[10px] font-mono uppercase text-[#71839A] font-semibold tracking-wider">
                    Suggested Explorations:
                  </div>
                  {suggestedFollowUps.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(prompt)}
                      className="w-full p-2 rounded-xl bg-[#101B2B] hover:bg-[#152337] text-xs text-[#A5B4C7] hover:text-white border border-white/[0.06] hover:border-white/[0.12] text-left transition flex items-center justify-between group cursor-pointer"
                    >
                      <span className="truncate">{prompt}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#71839A] group-hover:text-white shrink-0 ml-1" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat Messages */}
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-[#152337] text-white rounded-br-sm border border-white/[0.12]'
                      : 'surface-solid-elevated text-slate-100 rounded-bl-sm border border-white/[0.08]'
                  }`}
                >
                  {/* Assistant Header Badge */}
                  {msg.sender === 'tutor' && (
                    <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-white/[0.08]">
                      <span className="text-[10px] font-mono text-[#20D5C2] font-semibold flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        BioSphere Tutor · {msg.learningMode?.toUpperCase()} MODE
                      </span>
                      {msg.visualisationPlan && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#070B14] text-[#A5B4C7] border border-white/[0.06] font-mono">
                          {msg.visualisationPlan.panelCount} Panel(s) Active
                        </span>
                      )}
                    </div>
                  )}

                  {/* Message Body */}
                  {msg.sender === 'user' ? (
                    <div className="whitespace-pre-wrap font-sans text-slate-100 text-xs sm:text-sm">
                      {msg.text}
                    </div>
                  ) : (
                    <ScientificMarkdown content={msg.text} />
                  )}

                  {/* NEET Practice MCQs in Exam Prep Mode */}
                  {msg.practiceQuestions && msg.practiceQuestions.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-white/[0.08] space-y-2.5">
                      <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                        <GraduationCap className="w-4 h-4" />
                        Targeted Exam Practice Questions:
                      </div>
                      {msg.practiceQuestions.map(q => {
                        const selectedOption = mcqSelections[q.id];
                        const isAnswered = selectedOption !== undefined;
                        return (
                          <div key={q.id} className="p-2.5 rounded-xl bg-[#070B14] border border-white/[0.08] text-xs">
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[9px] font-mono text-[#71839A] uppercase">
                                {q.isPastNeetQuestion ? 'Verified NEET Question' : 'Curriculum Practice'}
                              </span>
                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#101B2B] text-amber-300 border border-amber-500/20">
                                {q.difficulty}
                              </span>
                            </div>
                            <p className="font-semibold text-white mb-2">{q.question}</p>
                            <div className="space-y-1">
                              {q.options.map(opt => {
                                const isCorrect = opt.id === q.correctOptionId;
                                const isSelected = selectedOption === opt.id;
                                let btnStyle = 'bg-[#101B2B] border-white/[0.06] text-slate-300 hover:bg-[#152337]';
                                if (isAnswered) {
                                  if (isCorrect) btnStyle = 'bg-emerald-950/80 border-emerald-500/40 text-emerald-200 font-bold';
                                  else if (isSelected) btnStyle = 'bg-rose-950/80 border-rose-500/40 text-rose-200';
                                }
                                return (
                                  <button
                                    key={opt.id}
                                    disabled={isAnswered}
                                    onClick={() => setMcqSelections(prev => ({ ...prev, [q.id]: opt.id }))}
                                    className={`w-full p-1.5 rounded-lg text-left text-[11px] border transition flex items-center justify-between cursor-pointer ${btnStyle}`}
                                  >
                                    <span>{opt.text}</span>
                                    {isAnswered && isCorrect && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>
                            {isAnswered && (
                              <div className="mt-2 text-[10px] text-slate-300 bg-[#101B2B] p-2 rounded-lg border border-white/[0.08] leading-relaxed">
                                <strong className="text-[#20D5C2]">Explanation:</strong> {q.explanation}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Citations Footer */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-2 pt-1 border-t border-white/[0.08] text-[10px] text-[#71839A] font-mono">
                      Sources: {msg.citations.join(' • ')}
                    </div>
                  )}
                </div>

                {/* Follow-up Action Chips under assistant message */}
                {msg.sender === 'tutor' && msg.visualisationPlan?.suggestedFollowUps && (
                  <div className="flex flex-wrap gap-1 mt-1.5 max-w-[92%]">
                    {msg.visualisationPlan.suggestedFollowUps.slice(0, 3).map((chip, cIdx) => (
                      <button
                        key={cIdx}
                        onClick={() => handleSendMessage(chip)}
                        className="px-2 py-0.5 rounded-full bg-[#101B2B] hover:bg-[#152337] text-[10px] text-[#A5B4C7] hover:text-white border border-white/[0.06] transition cursor-pointer"
                      >
                        ↳ {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Loading Indicator */}
            {loading && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#101B2B] border border-white/[0.08] text-xs text-[#20D5C2] w-fit">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Synthesizing biology knowledge & coordinating 3D views...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {chatSaveError && (
            <div
              role="alert"
              className="mx-3 mt-1 px-2.5 py-1.5 rounded-lg bg-rose-950/70 border border-rose-500/40 text-rose-200 text-[11px] flex items-center justify-between gap-2 shrink-0"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="truncate sm:whitespace-normal">{chatSaveError}</span>
              </div>
              <button
                type="button"
                onClick={() => setChatSaveError(null)}
                className="text-rose-300 hover:text-white shrink-0"
                aria-label="Dismiss save warning"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Composer Input Area */}
          <div className="p-3 bg-[#070B14] border-t border-white/[0.08] shrink-0">
            <div className="relative flex items-end bg-[#0A1220] border border-white/[0.1] focus-within:border-[#20D5C2]/60 rounded-xl overflow-hidden shadow-inner">
              <textarea
                ref={textareaRef}
                value={inputQuery}
                onChange={e => setInputQuery(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={`Ask BioSphere Tutor in ${learningMode.toUpperCase()} mode...`}
                rows={1}
                className="flex-1 bg-transparent py-2.5 pl-3 pr-10 text-xs text-white placeholder-[#71839A] focus:outline-none resize-none max-h-32"
              />
              <button
                disabled={!inputQuery.trim() || loading}
                onClick={() => handleSendMessage()}
                className="absolute right-2 bottom-2 p-1.5 rounded-lg bg-[#20D5C2] text-[#070B14] disabled:opacity-40 disabled:pointer-events-none hover:bg-[#1bbba9] transition cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#71839A] font-mono mt-1 px-1">
              <span>Shift + Enter for new line</span>
              <span className="text-[#A5B4C7]">Turso Sharded</span>
            </div>
          </div>
        </div>
        )}
      </div>

      {/* Histological / Cellular Modal */}
      {microscopicModalOpen && (
        <MicroscopicAnatomyModal
          initialSpecimenId={activeMicroscopicSpecimenId}
          onClose={() => setMicroscopicModalOpen(false)}
          onAskAiTutor={prompt => {
            if (viewMode === '3d-only') {
              onSwitchToAiMode?.();
            }
            setMobileTab('chat');
            handleSendMessage(prompt);
          }}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-3.5 py-2 rounded-lg bg-slate-900 border border-cyan-500/40 text-cyan-200 text-xs font-semibold shadow-2xl animate-fade-in flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
