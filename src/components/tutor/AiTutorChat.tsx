import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { aiTutorService, type AiStatusInfo, type ChatMessage } from '../../services/aiTutor';
import { type LearningMode } from '../../services/visualisationCoordinator';
import { chatHistoryService, type SavedConversationSummary } from '../../services/chatHistoryService';
import { authService, type AuthState } from '../../services/authService';
import {
  formatChatSaveError,
  getChatAccountKey,
  isRegisteredChatAccount,
  isStaleConversationError,
  verifyConversationOwner,
} from '../../utils/chatAccountIsolation';
import { HUMAN_BIOLOGY_DISCIPLINES } from '../../data/humanBiologyCurriculum';
import { ScientificMarkdown } from '../common/ScientificMarkdown';
import {
  Sparkles,
  Send,
  User,
  CheckCircle2,
  BookOpen,
  HelpCircle,
  ChevronDown,
  RefreshCw,
  Copy,
  Check,
  Plus,
  Trash2,
  Search,
  MessageSquare,
  PanelLeftClose,
  PanelLeft,
  AlertTriangle,
  Database,
  ThumbsUp,
  ThumbsDown,
  X,
  History,
  Edit2,
  ArrowDown,
  Dna,
  Activity,
  Layers,
  ArrowUpRight,
  LogIn,
  Box,
} from 'lucide-react';

interface AiTutorChatProps {
  initialPrompt?: string;
  initialDisciplineId?: string;
  activeContext?: { organName?: string; lessonTitle?: string; disciplineId?: string };
  onOpenAuth?: (mode?: 'login' | 'register') => void;
  onOpen3DWorkspace?: () => void;
}

// ----------------------------------------------------------------------------
// Date formatting & Grouping Helpers
// ----------------------------------------------------------------------------

function formatRelativeTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

interface HistoryGroups {
  today: SavedConversationSummary[];
  yesterday: SavedConversationSummary[];
  previous7Days: SavedConversationSummary[];
  older: SavedConversationSummary[];
}

function groupConversationsByDate(conversations: SavedConversationSummary[]): HistoryGroups {
  const today: SavedConversationSummary[] = [];
  const yesterday: SavedConversationSummary[] = [];
  const previous7Days: SavedConversationSummary[] = [];
  const older: SavedConversationSummary[] = [];

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86400000;
  const startOf7Days = startOfToday - 6 * 86400000;

  for (const conv of conversations) {
    const time = new Date(conv.updatedAt || conv.createdAt).getTime();
    if (time >= startOfToday) {
      today.push(conv);
    } else if (time >= startOfYesterday) {
      yesterday.push(conv);
    } else if (time >= startOf7Days) {
      previous7Days.push(conv);
    } else {
      older.push(conv);
    }
  }

  return { today, yesterday, previous7Days, older };
}

// ----------------------------------------------------------------------------
// Rich Scientific Markdown Renderer
// ----------------------------------------------------------------------------

const MarkdownContent: React.FC<{ content: string; onCopyCode?: (code: string) => void }> = ({
  content,
  onCopyCode,
}) => {
  return <ScientificMarkdown content={content} onCopyCode={onCopyCode} />;
};

// ----------------------------------------------------------------------------
// Four Prominent Biology Exploration Prompts for Welcome / Empty State
// ----------------------------------------------------------------------------

const SUGGESTED_BIOLOGY_PROMPTS = [
  {
    id: 'insulin',
    title: 'Explain how insulin affects the body.',
    category: 'Endocrinology & Metabolism',
    icon: Activity,
    prompt:
      'Explain how insulin affects the body. Detail glucose uptake via GLUT4, hepatic glycogen synthesis, and the physiological feedback loop.',
    tag: 'Homeostasis',
  },
  {
    id: 'nervous',
    title: 'Teach me the human nervous system.',
    category: 'Neuroscience & Anatomy',
    icon: Dna,
    prompt:
      'Teach me the human nervous system. Cover central vs peripheral divisions, neuronal action potentials, and synaptic transmission.',
    tag: 'Electrophysiology',
  },
  {
    id: 'mitosis',
    title: 'Explain cell division with a diagram.',
    category: 'Cell Biology & Genetics',
    icon: Layers,
    prompt:
      'Explain cell division with a diagrammatic description. Compare mitosis and meiosis, highlighting chromosome segregation and checkpoints.',
    tag: 'Cell Cycle',
  },
  {
    id: 'genetics',
    title: 'Test my knowledge of genetics.',
    category: 'Genetics & NEET Preparation',
    icon: BookOpen,
    prompt:
      'Test my knowledge of human genetics. Provide a multi-part conceptual question on Mendelian inheritance, chromatin epigenetics, and gene expression.',
    tag: 'Quiz & Challenge',
  },
];

// ----------------------------------------------------------------------------
// Main AI Tutor Chat Component
// ----------------------------------------------------------------------------

export const AiTutorChat: React.FC<AiTutorChatProps> = ({
  initialPrompt,
  initialDisciplineId,
  activeContext,
  onOpenAuth,
  onOpen3DWorkspace,
}) => {
  // Authentication state
  const [authState, setAuthState] = useState<AuthState>(authService.getState());

  useEffect(() => {
    return authService.subscribe(state => setAuthState(state));
  }, []);

  const [selectedDisciplineId, setSelectedDisciplineId] = useState<string>(
    initialDisciplineId || activeContext?.disciplineId || 'central'
  );
  const [learningLevel, setLearningLevel] = useState<
    'Foundational' | 'Advanced' | 'Clinical & Research' | 'NEET Focus'
  >('Advanced');
  const [learningMode, setLearningMode] = useState<LearningMode>('basic');

  const currentPersona = aiTutorService.getDisciplinePersona(selectedDisciplineId);

  // Chat conversation state
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [currentConversationTitle, setCurrentConversationTitle] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<Record<string, 'positive' | 'negative'>>({});
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [chatSaveError, setChatSaveError] = useState<string | null>(null);

  // History Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [historyList, setHistoryList] = useState<SavedConversationSummary[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historySearch, setHistorySearch] = useState('');

  // Modals & Action States
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [renameModalId, setRenameModalId] = useState<string | null>(null);
  const [renameInputTitle, setRenameInputTitle] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const accountKey = getChatAccountKey(authState);
  const isRegisteredUser = isRegisteredChatAccount(authState);
  const activeAccountUserId = authState.user?.userId || null;
  const activeAccountKeyRef = useRef<string>(accountKey);
  const [aiStatus, setAiStatus] = useState<AiStatusInfo>(() => aiTutorService.getStatusInfo());

  useEffect(() => {
    return aiTutorService.subscribeStatus((next) => setAiStatus(next));
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Track scroll position to conditionally show "Scroll to Latest" button
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);
    setShowScrollBottom(distanceFromBottom > 160);
  };

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  // Synchronize persona selection
  useEffect(() => {
    if (initialDisciplineId) {
      setSelectedDisciplineId(initialDisciplineId);
    }
  }, [initialDisciplineId]);

  // Isolate and reset all account-specific chat state on login, logout, guest switch, or account switch
  useEffect(() => {
    activeAccountKeyRef.current = accountKey;
    setCurrentConversationId(null);
    setCurrentConversationTitle('');
    setMessages([]);
    setInputQuery('');
    setHistoryList([]);
    setHistoryError(null);
    setChatSaveError(null);
    setFeedbackSubmitted({});
    setHistorySearch('');
    setDeleteConfirmId(null);
    setRenameModalId(null);
  }, [accountKey]);

  // Load chat history from Turso Database 3 for the active account
  const loadHistory = useCallback(async () => {
    const requestKey = accountKey;
    const expectedUserId = activeAccountUserId;
    if (!isRegisteredUser) {
      setHistoryList([]);
      setHistoryError(null);
      setLoadingHistory(false);
      return;
    }

    setLoadingHistory(true);
    setHistoryError(null);
    try {
      const convs = await chatHistoryService.listConversations();
      if (activeAccountKeyRef.current !== requestKey) return;
      setHistoryList(convs.filter(c => verifyConversationOwner(c, expectedUserId)));
    } catch (err: any) {
      if (activeAccountKeyRef.current !== requestKey) return;
      console.warn('[AiTutorChat] Could not load chat history:', err.message);
      setHistoryError(err.message || 'Unable to load chat history. Please verify connection and retry.');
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
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [inputQuery]);

  // Start fresh New Chat
  const handleStartNewChat = () => {
    setCurrentConversationId(null);
    setCurrentConversationTitle('');
    setMessages([]);
    setInputQuery('');
    setChatSaveError(null);
    showToast('Started new conversation');
  };

  // Resume previous conversation from Turso Database 3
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
        setCurrentConversationTitle(result.conversation.title);

        const loadedMessages: ChatMessage[] = result.messages.map(m => ({
          id: m.messageId,
          sender: m.role === 'user' ? 'user' : 'tutor',
          text: m.content,
          timestamp: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          disciplineId: m.metadata?.disciplineId,
          topicTitle: m.metadata?.topicTitle,
          contextTag: m.metadata?.contextTag || (m.role === 'user' ? undefined : currentPersona.shortName),
          citations: m.metadata?.citations,
          isVerifiedKnowledge: m.metadata?.isVerifiedKnowledge ?? true,
          isDemoFallback: m.metadata?.isDemoFallback ?? false,
        }));

        setMessages(loadedMessages);
        setTimeout(() => scrollToBottom('auto'), 50);
      } else if (result === null) {
        setCurrentConversationId(null);
        showToast('Conversation was not found for this account.');
      }
    } catch (err: any) {
      if (activeAccountKeyRef.current !== requestKey) return;
      console.error('[AiTutorChat] Failed to load conversation:', err);
      showToast(`Error restoring conversation: ${err.message}`);
    } finally {
      if (activeAccountKeyRef.current === requestKey) {
        setLoading(false);
      }
    }
  };

  // Delete conversation permanently from Turso Database 3
  const handleConfirmDelete = async () => {
    if (!deleteConfirmId) return;
    setDeleting(true);

    try {
      await chatHistoryService.deleteConversation(deleteConfirmId);
      setHistoryList(prev => prev.filter(c => c.conversationId !== deleteConfirmId));

      if (deleteConfirmId === currentConversationId) {
        handleStartNewChat();
      }
      showToast('Conversation deleted permanently from Turso DB');
    } catch (err: any) {
      console.error('[AiTutorChat] Delete failed:', err);
      showToast(`Delete failed: ${err.message}`);
    } finally {
      setDeleting(false);
      setDeleteConfirmId(null);
    }
  };

  // Rename conversation title
  const handleConfirmRename = async () => {
    if (!renameModalId || !renameInputTitle.trim()) return;
    setRenaming(true);

    try {
      const trimmed = renameInputTitle.trim();
      const updated = await chatHistoryService.updateTitle(renameModalId, trimmed);
      setHistoryList(prev =>
        prev.map(c => (c.conversationId === renameModalId ? { ...c, title: updated.title } : c))
      );

      if (renameModalId === currentConversationId) {
        setCurrentConversationTitle(updated.title);
      }
      showToast('Conversation renamed successfully');
    } catch (err: any) {
      console.error('[AiTutorChat] Rename failed:', err);
      showToast(`Rename failed: ${err.message}`);
    } finally {
      setRenaming(false);
      setRenameModalId(null);
    }
  };

  // Send message and persist to user's assigned Turso Database 3 shard
  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || loading) return;

    const userMessageId = `msg-user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMessageId,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      disciplineId: selectedDisciplineId,
      contextTag: currentPersona.shortName,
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
              metadata: {
                disciplineId: selectedDisciplineId,
                contextTag: currentPersona.shortName,
              },
            },
          });
          if (activeAccountKeyRef.current !== requestKey) return;
          if (verifyConversationOwner(createdConv, expectedUserId)) {
            activeConvId = createdConv.conversationId;
            setCurrentConversationId(activeConvId);
            setCurrentConversationTitle(newTitle);

            // Optimistically add to sidebar history
            setHistoryList(prev => [
              {
                conversationId: createdConv.conversationId,
                userId: createdConv.userId,
                title: createdConv.title,
                createdAt: createdConv.createdAt,
                updatedAt: createdConv.updatedAt,
                lastMessagePreview: createdConv.lastMessagePreview,
              },
              ...prev.filter(c => c.conversationId !== createdConv.conversationId),
            ]);
          }
        } else {
          await chatHistoryService.appendMessage(activeConvId, {
            messageId: userMessageId,
            role: 'user',
            content: query,
            metadata: {
              disciplineId: selectedDisciplineId,
              contextTag: currentPersona.shortName,
            },
          });
        }
      } catch (dbErr: any) {
        if (activeAccountKeyRef.current !== requestKey) return;
        const stale = isStaleConversationError(dbErr);
        if (stale) {
          activeConvId = null;
          setCurrentConversationId(null);
          setCurrentConversationTitle('');
          void loadHistory();
        }
        const errMsg = formatChatSaveError(dbErr, stale);
        setChatSaveError(errMsg);
        showToast(errMsg);
        console.warn('[AiTutorChat] Could not persist user message to Database 3:', dbErr.message);
      }
    }

    // Call AI Tutor with conversation history context
    try {
      const priorHistory = messages.map(m => ({
        sender: m.sender,
        text: m.text,
      }));

      const tutorReply = await aiTutorService.sendQuery(query, {
        disciplineId: selectedDisciplineId,
        topicTitle: activeContext?.lessonTitle,
        organName: activeContext?.organName,
        learningMode,
        learningLevel,
        history: priorHistory,
      });

      if (activeAccountKeyRef.current !== requestKey) return;

      setMessages(prev => [...prev, tutorReply]);
      setTimeout(() => scrollToBottom('smooth'), 50);

      // Persist assistant message to Database 3
      if (isRegisteredChatAccount(authState) && activeConvId) {
        try {
          await chatHistoryService.appendMessage(activeConvId, {
            messageId: tutorReply.id,
            role: 'assistant',
            content: tutorReply.text,
            metadata: {
              disciplineId: tutorReply.disciplineId,
              topicTitle: tutorReply.topicTitle,
              contextTag: tutorReply.contextTag,
              citations: tutorReply.citations,
              isVerifiedKnowledge: tutorReply.isVerifiedKnowledge,
              isDemoFallback: tutorReply.isDemoFallback,
            },
          });

          // Refresh history so active conversation sits at top
          if (activeAccountKeyRef.current === requestKey) {
            loadHistory();
          }
        } catch (dbErr: any) {
          if (activeAccountKeyRef.current !== requestKey) return;
          const stale = isStaleConversationError(dbErr);
          if (stale) {
            setCurrentConversationId(null);
            setCurrentConversationTitle('');
            void loadHistory();
          }
          const errMsg = formatChatSaveError(dbErr, stale);
          setChatSaveError(errMsg);
          showToast(errMsg);
          console.warn('[AiTutorChat] Could not persist assistant message to Database 3:', dbErr.message);
        }
      }
    } catch (err: any) {
      if (activeAccountKeyRef.current !== requestKey) return;
      console.error('Error sending query to AI Tutor:', err);
      showToast(err?.message || 'Error communicating with AI service. Please retry.');
    } finally {
      if (activeAccountKeyRef.current === requestKey) {
        setLoading(false);
      }
    }
  };

  // Trigger initialPrompt if passed
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim().length > 0) {
      handleSendMessage(initialPrompt);
    }
  }, [initialPrompt]);

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFeedback = async (messageId: string, rating: 'positive' | 'negative') => {
    setFeedbackSubmitted(prev => ({ ...prev, [messageId]: rating }));
    showToast(rating === 'positive' ? 'Feedback recorded: Helpful' : 'Feedback recorded: Needs improvement');
    if (currentConversationId && authState.isAuthenticated) {
      await chatHistoryService.submitFeedback(currentConversationId, messageId, rating);
    }
  };

  // Filtered and grouped history
  const filteredHistory = useMemo(() => {
    if (!historySearch.trim()) return historyList;
    const lower = historySearch.toLowerCase();
    return historyList.filter(
      item =>
        item.title.toLowerCase().includes(lower) ||
        (item.lastMessagePreview && item.lastMessagePreview.toLowerCase().includes(lower))
    );
  }, [historyList, historySearch]);

  const groupedHistory = useMemo(() => {
    return groupConversationsByDate(filteredHistory);
  }, [filteredHistory]);

  const assignedShardNumber = authState.user?.shardNumber || 1;

  // Render individual history item
  const renderHistoryItem = (item: SavedConversationSummary) => {
    const isActive = item.conversationId === currentConversationId;
    return (
      <div
        key={item.conversationId}
        onClick={() => {
          handleSelectConversation(item.conversationId);
          if (window.innerWidth < 1024) setSidebarOpen(false);
        }}
        className={`group relative p-2.5 rounded-xl text-left cursor-pointer transition-all border flex flex-col gap-1 ${isActive
            ? 'bg-cyan-950/70 border-cyan-500/70 text-white shadow-lg shadow-cyan-950/40 ring-1 ring-cyan-500/30'
            : 'bg-slate-900/40 hover:bg-slate-900/90 border-slate-800/60 text-slate-300 hover:text-white hover:border-slate-700/80'
          }`}
      >
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-xs font-semibold truncate flex-1 leading-snug">
            {item.title || 'Untitled Conversation'}
          </span>
          <span className="text-[10px] text-slate-400 shrink-0 font-mono">
            {formatRelativeTime(item.updatedAt || item.createdAt)}
          </span>
        </div>

        {item.lastMessagePreview && (
          <p className="text-[11px] text-slate-400 line-clamp-1 leading-tight pr-14 font-sans">
            {item.lastMessagePreview}
          </p>
        )}

        {/* Hover / contextual action buttons */}
        <div className="absolute right-2 bottom-1.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={e => {
              e.stopPropagation();
              setRenameModalId(item.conversationId);
              setRenameInputTitle(item.title);
            }}
            className="p-1 rounded-md text-slate-400 hover:text-cyan-300 hover:bg-slate-800/90 transition"
            title="Rename conversation"
          >
            <Edit2 className="w-3 h-3" />
          </button>
          <button
            onClick={e => {
              e.stopPropagation();
              setDeleteConfirmId(item.conversationId);
            }}
            className="p-1 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-950/50 transition"
            title="Delete conversation"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-5.5rem)] sm:h-[calc(100vh-6.5rem)] flex surface-solid-secondary border border-white/[0.08] rounded-2xl overflow-hidden shadow-2xl text-slate-100 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-4 right-4 z-50 bg-[#101B2B] border border-[#20D5C2]/40 text-white px-3.5 py-2 rounded-xl text-xs shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-[#20D5C2] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Mobile Backdrop for Sidebar Drawer */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 lg:hidden"
        />
      )}

      {/* ========================================================================= */}
      {/* 1. PERSISTENT & COLLAPSIBLE HISTORY SIDEBAR (Turso 6-Shard Cluster)         */}
      {/* ========================================================================= */}
      <aside
        className={`${sidebarOpen ? 'w-72 sm:w-80 translate-x-0' : 'w-0 -translate-x-full lg:w-0'
          } fixed lg:relative inset-y-0 left-0 transition-all duration-300 ease-in-out shrink-0 bg-[#070B14] border-r border-white/[0.08] flex flex-col z-40 lg:z-20 overflow-hidden shadow-2xl lg:shadow-none`}
      >
        {/* Sidebar Header */}
        <div className="p-3.5 border-b border-white/[0.08] flex items-center justify-between gap-2 shrink-0 bg-[#070B14]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#101B2B] border border-white/[0.1] flex items-center justify-center text-[#20D5C2] shrink-0">
              <History className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs font-bold text-white tracking-wider uppercase font-mono truncate">
                Chat History
              </h3>
              {authState.isAuthenticated && !authState.isGuest ? (
                <div className="flex items-center gap-1 text-[10px] text-[#A5B4C7] font-mono">
                  <Database className="w-3 h-3 text-[#20D5C2]" />
                  <span>training-log-{assignedShardNumber}</span>
                </div>
              ) : (
                <span className="text-[10px] text-[#71839A] font-mono">Guest Mode</span>
              )}
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg text-[#71839A] hover:text-white hover:bg-[#101B2B] transition cursor-pointer"
            title="Collapse history"
            aria-label="Collapse history sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* Action: New Chat Button */}
        <div className="p-3 border-b border-slate-800/60 shrink-0">
          <button
            onClick={handleStartNewChat}
            className="w-full py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/60 transition active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Search History Filter */}
        <div className="p-3 border-b border-slate-800/60 shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={historySearch}
              onChange={e => setHistorySearch(e.target.value)}
              placeholder="Search conversations..."
              className="w-full bg-slate-900/90 border border-slate-800 rounded-lg pl-8 pr-7 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            {historySearch && (
              <button
                onClick={() => setHistorySearch('')}
                className="absolute right-2 top-2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Conversations List with Date Groupings */}
        <div className="flex-1 overflow-y-auto p-2 space-y-3 scrollbar-thin scrollbar-thumb-slate-800">
          {loadingHistory ? (
            <div className="p-6 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
              <span>Loading saved dialogues...</span>
            </div>
          ) : historyError ? (
            <div className="p-4 rounded-xl bg-red-950/40 border border-red-900/50 text-xs text-red-300 text-center space-y-2.5">
              <AlertTriangle className="w-5 h-5 text-red-400 mx-auto" />
              <p className="leading-snug">{historyError}</p>
              <button
                onClick={loadHistory}
                className="px-3 py-1 rounded-lg bg-red-900/60 hover:bg-red-800/80 text-white font-semibold transition"
              >
                Retry Loading
              </button>
            </div>
          ) : !authState.isAuthenticated || authState.isGuest ? (
            <div className="p-4 rounded-xl bg-slate-900/80 border border-cyan-900/40 text-xs text-slate-300 text-center space-y-3 mt-4">
              <Database className="w-7 h-7 text-cyan-400 mx-auto" />
              <div>
                <p className="font-bold text-white text-sm">Save Your History</p>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  Sign in to automatically save your biology dialogues across devices on Turso Database 3.
                </p>
              </div>
              <button
                onClick={() => onOpenAuth?.('login')}
                className="w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In / Register</span>
              </button>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 space-y-2.5 mt-6">
              <MessageSquare className="w-7 h-7 text-slate-600 mx-auto" />
              <p className="text-slate-300 font-semibold">
                {historySearch ? 'No matching conversations' : 'No previous conversations'}
              </p>
              <p className="text-[11px] text-slate-500">
                {historySearch
                  ? 'Try a different search keyword.'
                  : 'Ask a question or select a prompt to begin!'}
              </p>
              {!historySearch && (
                <button
                  onClick={handleStartNewChat}
                  className="mt-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold transition"
                >
                  Start a new chat
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Today Group */}
              {groupedHistory.today.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold text-cyan-400 uppercase tracking-wider font-mono">
                    Today
                  </div>
                  {groupedHistory.today.map(renderHistoryItem)}
                </div>
              )}

              {/* Yesterday Group */}
              {groupedHistory.yesterday.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                    Yesterday
                  </div>
                  {groupedHistory.yesterday.map(renderHistoryItem)}
                </div>
              )}

              {/* Previous 7 Days */}
              {groupedHistory.previous7Days.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                    Previous 7 Days
                  </div>
                  {groupedHistory.previous7Days.map(renderHistoryItem)}
                </div>
              )}

              {/* Older */}
              {groupedHistory.older.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                    Older
                  </div>
                  {groupedHistory.older.map(renderHistoryItem)}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar Footer with Shard Badge */}
        {authState.isAuthenticated && !authState.isGuest && (
          <div className="p-3 border-t border-slate-800/80 bg-slate-900/80 text-[10px] text-slate-400 flex items-center justify-between shrink-0 font-mono">
            <span className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              <span>Turso Shard {assignedShardNumber}</span>
            </span>
            <span className="text-emerald-400 flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Synced
            </span>
          </div>
        )}
      </aside>

      {/* ========================================================================= */}
      {/* 2. MAIN CHAT WORKSPACE AREA                                                */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Top Header Bar */}
        <header className="bg-[#070B14] border-b border-white/[0.08] p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Toggle History Sidebar button */}
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-xl bg-[#0A1220] hover:bg-[#101B2B] text-[#A5B4C7] border border-white/[0.08] transition shrink-0 cursor-pointer"
                title="Open Chat History"
                aria-label="Open Chat History"
              >
                <PanelLeft className="w-4 h-4" />
              </button>
            )}

            <div className="w-9 h-9 rounded-xl bg-[#101B2B] border border-white/[0.1] flex items-center justify-center text-[#20D5C2] shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white truncate">
                  {currentConversationTitle || currentPersona.title}
                </h2>
                {currentConversationId && (
                  <button
                    onClick={() => {
                      setRenameModalId(currentConversationId);
                      setRenameInputTitle(currentConversationTitle);
                    }}
                    className="p-1 rounded text-[#71839A] hover:text-white transition cursor-pointer"
                    title="Rename current conversation"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                )}
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#101B2B] text-[#A5B4C7] border border-white/[0.08] font-mono uppercase font-semibold shrink-0 hidden md:inline-block">
                  Specialized AI
                </span>
              </div>
              <p className="text-xs text-[#71839A] line-clamp-1 font-sans">
                {currentPersona.description}
              </p>
            </div>
          </div>

          {/* Persona Selector Dropdown, Level Pill & Live API Badge */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Discipline Selector */}
            <div className="relative">
              <select
                value={selectedDisciplineId}
                onChange={e => {
                  const newId = e.target.value;
                  setSelectedDisciplineId(newId);
                  const newP = aiTutorService.getDisciplinePersona(newId);
                  showToast(`Switched persona to ${newP.shortName}`);
                }}
                className="bg-slate-950 text-slate-200 text-xs font-semibold rounded-lg px-3 py-1.5 border border-slate-700 focus:outline-none focus:border-cyan-500 cursor-pointer pr-7 appearance-none"
              >
                <option value="central">🌐 Central Multi-Discipline AI Tutor</option>
                {HUMAN_BIOLOGY_DISCIPLINES.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.code}. {d.name} Specialist
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-2.5 pointer-events-none" />
            </div>

            {/* Learning Mode Toggle */}
            <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setLearningMode('basic')}
                className={`px-2 py-1 rounded-md font-semibold transition ${learningMode === 'basic'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Basic Learning: Concept-building and intuitive analogies"
              >
                Basic
              </button>
              <button
                type="button"
                onClick={() => setLearningMode('exam')}
                className={`px-2 py-1 rounded-md font-semibold transition ${learningMode === 'exam'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Exam Preparation: NEET syllabus, high-yield distinctions & MCQs"
              >
                Exam Prep
              </button>
              <button
                type="button"
                onClick={() => setLearningMode('deep')}
                className={`px-2 py-1 rounded-md font-semibold transition ${learningMode === 'deep'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                  }`}
                title="Deep Learning: Multi-scale physiological and molecular analysis"
              >
                Deep
              </button>
            </div>

            {/* Level Selector */}
            <select
              value={learningLevel}
              onChange={e => setLearningLevel(e.target.value as any)}
              className="bg-slate-950 text-slate-300 text-xs rounded-lg px-2.5 py-1.5 border border-slate-700 focus:outline-none focus:border-cyan-500 cursor-pointer hidden sm:inline-block"
            >
              <option value="Foundational">Level: Foundational</option>
              <option value="Advanced">Level: Advanced Conceptual</option>
              <option value="Clinical & Research">Level: Clinical & Research</option>
              <option value="NEET Focus">Level: NEET Medical Prep</option>
            </select>

            {/* API Status Badge */}
            <div
              title={aiStatus.detail || `${aiStatus.label} (${aiStatus.model})`}
              className={`text-[11px] px-2.5 py-1 rounded-full font-semibold flex items-center gap-1 border ${aiStatus.status === 'active'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : aiStatus.status === 'checking'
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}
            >
              <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
              <span>{aiStatus.label}</span>
            </div>

            {/* Quick Link to 3D Learning Workspace */}
            {onOpen3DWorkspace && (
              <button
                onClick={onOpen3DWorkspace}
                className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-cyan-950 to-slate-900 border border-cyan-500/50 hover:border-cyan-400 text-cyan-300 text-xs font-bold transition flex items-center gap-1.5 shadow"
                title="Switch to 75% 3D Viewer & 25% Chat Integrated Workspace"
              >
                <Box className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">3D Learning Workspace</span>
              </button>
            )}
          </div>
        </header>

        {/* Chat Messages Body with Scroll Tracking */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-800"
        >
          {/* Welcome / Empty State when conversation has no messages */}
          {messages.length === 0 ? (
            <div className="max-w-2xl mx-auto py-6 sm:py-10 space-y-8 animate-in fade-in duration-300">
              {/* Welcoming BioSphere AI Hero Card */}
              <div className="text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-600 to-teal-500 flex items-center justify-center text-white mx-auto shadow-xl shadow-cyan-950/60 ring-2 ring-cyan-400/30">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  BioSphere AI Learning Assistant
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                  Authoritative multi-disciplinary biology tutor with verified knowledge graph RAG,
                  physiological feedback loops, and 6-shard persistent training log storage.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1 font-mono text-[11px]">
                  <span className="px-2.5 py-1 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800/80">
                    Active: {currentPersona.title}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-slate-900 text-slate-300 border border-slate-800">
                    Target: {learningLevel}
                  </span>
                </div>
              </div>

              {/* 4 Suggested Biology Prompt Cards */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">
                  <span>Suggested Biology Investigations</span>
                  <span className="text-[10px] text-cyan-400">Click to explore</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SUGGESTED_BIOLOGY_PROMPTS.map(card => {
                    const Icon = card.icon;
                    return (
                      <div
                        key={card.id}
                        onClick={() => handleSendMessage(card.prompt)}
                        className="group p-4 rounded-xl bg-slate-900/60 hover:bg-slate-900/90 border border-slate-800 hover:border-cyan-500/60 transition-all shadow-md hover:shadow-cyan-950/30 cursor-pointer flex flex-col justify-between gap-3 text-left"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-800/80 flex items-center justify-center text-cyan-400 shrink-0 group-hover:scale-110 transition-transform">
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700/60">
                            {card.tag}
                          </span>
                        </div>

                        <div>
                          <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug">
                            {card.title}
                          </h4>
                          <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                            {card.category}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 text-[10px] text-cyan-400 font-mono">
                          <span>Explore mechanism</span>
                          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            messages.map(msg => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'
                    }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-white font-bold text-xs shadow-sm ${isUser
                        ? 'bg-[#152337] border border-white/[0.12]'
                        : 'bg-[#101B2B] border border-white/[0.10]'
                      }`}
                  >
                    {isUser ? <User className="w-4 h-4 text-slate-200" /> : <Sparkles className="w-4 h-4 text-[#20D5C2]" />}
                  </div>

                  <div
                    className={`group relative rounded-2xl p-4 sm:p-5 text-xs sm:text-sm leading-relaxed ${isUser
                        ? 'bg-[#152337] text-white shadow-sm border border-white/[0.12]'
                        : 'surface-solid-elevated text-slate-100 border border-white/[0.08] shadow-sm'
                      }`}
                  >
                    {!isUser && msg.contextTag && (
                      <div className="flex items-center justify-between text-[11px] text-cyan-400 border-b border-slate-800/80 pb-2 mb-3 font-mono">
                        <span className="font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{msg.contextTag} Response</span>
                        </span>
                        <span className="text-slate-400">{msg.timestamp}</span>
                      </div>
                    )}

                    {isUser ? (
                      <p className="whitespace-pre-wrap font-sans text-white text-xs sm:text-sm">
                        {msg.text}
                      </p>
                    ) : (
                      <MarkdownContent content={msg.text} onCopyCode={code => handleCopyText(msg.id, code)} />
                    )}

                    {/* Citations & Feedback Bar for Assistant Responses */}
                    {!isUser && (
                      <div className="mt-4 pt-3 border-t border-slate-800/80 text-[10px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {msg.citations && msg.citations.length > 0 ? (
                            <>
                              <BookOpen className="w-3 h-3 text-cyan-400 shrink-0" />
                              <span className="line-clamp-1">
                                Grounding: {msg.citations.slice(0, 3).join(' • ')}
                              </span>
                            </>
                          ) : (
                            <span>BioSphere Peer-Reviewed Curriculum</span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {/* Feedback Actions */}
                          <div className="flex items-center gap-1 mr-1">
                            <button
                              onClick={() => handleFeedback(msg.id, 'positive')}
                              className={`p-1 rounded hover:text-emerald-400 transition ${feedbackSubmitted[msg.id] === 'positive'
                                  ? 'text-emerald-400'
                                  : 'text-slate-400'
                                }`}
                              title="Helpful explanation"
                            >
                              <ThumbsUp className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleFeedback(msg.id, 'negative')}
                              className={`p-1 rounded hover:text-red-400 transition ${feedbackSubmitted[msg.id] === 'negative' ? 'text-red-400' : 'text-slate-400'
                                }`}
                              title="Needs improvement"
                            >
                              <ThumbsDown className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Copy Action */}
                          <button
                            onClick={() => handleCopyText(msg.id, msg.text)}
                            className="text-slate-400 hover:text-white flex items-center gap-1 transition font-mono"
                            title="Copy response"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copy
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {/* Thinking / Loading indicator */}
          {loading && (
            <div className="flex gap-3 max-w-lg mr-auto animate-in fade-in duration-200">
              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400 animate-pulse">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 flex items-center gap-3 shadow-lg">
                <RefreshCw className="w-4 h-4 animate-spin text-cyan-400 shrink-0" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-white">Synthesizing biology explanation...</p>
                  <p className="text-[11px] text-slate-400">
                    Retrieving verified Knowledge Graph mechanisms & RAG curricula
                  </p>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Floating Scroll to Latest Button */}
        {showScrollBottom && (
          <button
            onClick={() => scrollToBottom('smooth')}
            className="absolute bottom-24 right-6 z-20 p-2.5 rounded-full bg-slate-900/95 border border-cyan-500/60 text-cyan-400 hover:text-white hover:bg-slate-800 shadow-xl transition flex items-center gap-1 text-xs font-mono animate-in fade-in zoom-in-95 cursor-pointer"
            title="Scroll to latest response"
          >
            <ArrowDown className="w-4 h-4 animate-bounce" />
            <span className="hidden sm:inline">Latest</span>
          </button>
        )}

        {/* Suggested Quick Queries Toolbar */}
        <div className="bg-slate-950/80 border-t border-slate-800/80 px-3 py-2 overflow-x-auto scrollbar-none flex items-center gap-2 shrink-0">
          <span className="text-[11px] text-cyan-400 font-semibold uppercase font-mono shrink-0 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" /> Suggested:
          </span>
          {currentPersona.sampleQueries.map((queryText: string, qIdx: number) => (
            <button
              key={qIdx}
              onClick={() => handleSendMessage(queryText)}
              className="px-3 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-[11px] whitespace-nowrap transition active:scale-95 cursor-pointer"
            >
              {queryText}
            </button>
          ))}
        </div>

        {chatSaveError && (
          <div
            role="alert"
            className="mx-3 mt-2 px-3 py-2 rounded-lg bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs flex items-center justify-between gap-2 shrink-0"
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span className="truncate sm:whitespace-normal">{chatSaveError}</span>
            </div>
            <button
              type="button"
              onClick={() => setChatSaveError(null)}
              className="text-rose-300 hover:text-white shrink-0"
              aria-label="Dismiss save warning"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Message Composer Bar with Multiline Textarea */}
        <footer className="p-3 sm:p-4 bg-[#070B14] border-t border-white/[0.08] shrink-0">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-end gap-2.5"
          >
            <div className="flex-1 bg-[#0A1220] border border-white/[0.1] focus-within:border-[#20D5C2]/60 rounded-xl px-3.5 py-2 transition shadow-inner">
              <textarea
                ref={textareaRef}
                value={inputQuery}
                rows={1}
                onChange={e => setInputQuery(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={`Ask ${currentPersona.title} (Enter to send, Shift+Enter for newline)...`}
                className="w-full bg-transparent text-xs sm:text-sm text-slate-100 placeholder-[#71839A] focus:outline-none resize-none max-h-40 overflow-y-auto leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={loading || inputQuery.trim().length === 0}
              className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#20D5C2] hover:bg-[#1bbba9] disabled:opacity-40 text-[#070B14] font-semibold transition flex items-center gap-1.5 shrink-0 text-xs sm:text-sm active:scale-95 cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span className="hidden sm:inline">Sending...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send</span>
                </>
              )}
            </button>
          </form>
        </footer>
      </div>

      {/* ========================================================================= */}
      {/* 3. DELETE CONFIRMATION MODAL                                               */}
      {/* ========================================================================= */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-red-900/60 rounded-2xl max-w-sm w-full p-5 shadow-2xl text-slate-100 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-950 border border-red-800/80 flex items-center justify-center text-red-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Delete Conversation?</h4>
                <p className="text-xs text-slate-400">Turso Database 3 Permanent Deletion</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Delete this conversation and all associated messages from your assigned training log?
              This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                disabled={deleting}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold transition shadow-lg shadow-red-950/60 flex items-center gap-1.5 cursor-pointer"
              >
                {deleting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" /> Confirm Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. RENAME CONVERSATION MODAL                                               */}
      {/* ========================================================================= */}
      {renameModalId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-800/60 rounded-2xl max-w-sm w-full p-5 shadow-2xl text-slate-100 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-800/80 flex items-center justify-center text-cyan-400 shrink-0">
                <Edit2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Rename Conversation</h4>
                <p className="text-xs text-slate-400">Update title in Turso DB3</p>
              </div>
            </div>

            <div>
              <label className="text-[11px] text-slate-400 font-mono uppercase block mb-1">
                Conversation Title
              </label>
              <input
                type="text"
                value={renameInputTitle}
                onChange={e => setRenameInputTitle(e.target.value)}
                maxLength={60}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                placeholder="Enter title..."
                autoFocus
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRenameModalId(null)}
                disabled={renaming}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmRename}
                disabled={renaming || !renameInputTitle.trim()}
                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-slate-950 text-xs font-bold transition shadow-lg shadow-cyan-950/60 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {renaming ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" /> Save Title
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
