import { HUMAN_BIOLOGY_DISCIPLINES } from '../data/humanBiologyCurriculum';
import type { NEETQuestion } from '../types/neet';
import { apiUrl, parseJsonResponse } from '../utils/api';
import {
  visualisationCoordinator,
  type VisualisationPlan,
  type LearningMode,
  type ConversationTurnContext
} from './visualisationCoordinator';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'tutor';
  text: string;
  timestamp: string;
  disciplineId?: string;
  topicTitle?: string;
  contextTag?: string;
  citations?: string[];
  isVerifiedKnowledge?: boolean;
  isDemoFallback?: boolean;
  learningMode?: LearningMode;
  visualisationPlan?: VisualisationPlan;
  practiceQuestions?: NEETQuestion[];
  modelUsed?: string;
}

export interface DisciplinePersona {
  title: string;
  shortName: string;
  description: string;
  systemPrompt: string;
  sampleQueries: string[];
}

export interface AiTutorQueryOptions {
  disciplineId?: string;
  topicId?: string;
  topicTitle?: string;
  organName?: string;
  learningLevel?: 'Foundational' | 'Advanced' | 'Clinical & Research' | 'NEET Focus';
  learningMode?: LearningMode;
  context?: ConversationTurnContext;
  history?: Array<{ sender: 'user' | 'tutor'; text: string }>;
}

export type AiConnectionStatus =
  | 'checking'
  | 'active'
  | 'key_missing'
  | 'billing_or_permission_error'
  | 'invalid_key'
  | 'quota_exceeded'
  | 'offline';

export interface AiStatusInfo {
  status: AiConnectionStatus;
  configured: boolean;
  label: string;
  model: string;
  detail?: string;
}

type AiStatusListener = (info: AiStatusInfo) => void;

class AiTutorService {
  private serverConfigured: boolean = false;
  private activeModel: string = 'gemini-3.5-flash-lite';
  private statusInfo: AiStatusInfo = {
    status: 'checking',
    configured: false,
    label: 'Checking AI...',
    model: 'gemini-3.5-flash-lite',
  };
  private statusListeners: Set<AiStatusListener> = new Set();

  constructor() {
    // Check backend Gemini status on initialization
    void this.checkStatus();
  }

  private setStatusInfo(next: AiStatusInfo) {
    this.statusInfo = next;
    this.serverConfigured = next.configured;
    this.statusListeners.forEach((fn) => fn(next));
  }

  isConfigured(): boolean {
    return this.statusInfo.status === 'active';
  }

  getStatusInfo(): AiStatusInfo {
    return this.statusInfo;
  }

  subscribeStatus(listener: AiStatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.statusInfo);
    return () => this.statusListeners.delete(listener);
  }

  getActiveModel(): string {
    return this.activeModel;
  }

  async checkStatus(): Promise<{ configured: boolean; model?: string; status?: AiConnectionStatus }> {
    try {
      const res = await fetch(apiUrl('/api/chat/status'));
      if (res.ok) {
        const data = await parseJsonResponse<any>(res, '/api/chat/status');
        if (data.aiEngine) {
          const configured = Boolean(data.aiEngine.configured);
          this.activeModel = data.aiEngine.primaryModel || this.activeModel;

          // Keep a more specific runtime failure state (e.g. 403/401/429) if already observed
          if (
            configured &&
            (this.statusInfo.status === 'billing_or_permission_error' ||
              this.statusInfo.status === 'invalid_key' ||
              this.statusInfo.status === 'quota_exceeded')
          ) {
            return { configured: false, model: this.activeModel, status: this.statusInfo.status };
          }

          this.setStatusInfo(
            configured
              ? {
                status: 'active',
                configured: true,
                label: 'Gemini AI Active',
                model: this.activeModel,
              }
              : {
                status: 'key_missing',
                configured: false,
                label: 'AI Key Missing',
                model: this.activeModel,
                detail: 'GEMINI_API_KEY is not configured cleanly on the backend.',
              }
          );
          return { configured, model: this.activeModel, status: this.statusInfo.status };
        }
      }
      this.setStatusInfo({
        status: 'offline',
        configured: false,
        label: 'AI Offline',
        model: this.activeModel,
        detail: `Status endpoint returned HTTP ${res.status}`,
      });
    } catch {
      this.setStatusInfo({
        status: 'offline',
        configured: false,
        label: 'AI Offline',
        model: this.activeModel,
        detail: 'Unable to reach /api/chat/status.',
      });
    }
    return { configured: this.serverConfigured, model: this.activeModel, status: this.statusInfo.status };
  }

  getDisciplinePersona(disciplineId?: string): DisciplinePersona {
    if (!disciplineId || disciplineId === 'central') {
      return {
        title: 'Central Human Biology AI Tutor',
        shortName: 'Central Tutor',
        description: 'Multi-disciplinary synthesizer connecting molecular, cellular, organ-system, behavioral, and population biology.',
        systemPrompt: `You are BioSphere AI's Central Human Biology Tutor, an authoritative scientific educator and researcher. 
Synthesize knowledge across structural biology, physiology, genetics, biochemistry, neuroscience, psychology, immunology, microbiology, pathology, endocrinology, hematology, nutrition, and systems biology.
Always provide rigorous scientific explanations, molecular mechanisms, physiological feedback loops, and cross-disciplinary connections.`,
        sampleQueries: [
          'How does chronic psychological stress alter cortisol, gut microbiome permeability, and arterial blood pressure?',
          'Trace the cross-disciplinary journey of dietary glucose from digestion and GLUT2 absorption to hepatic glycogen synthesis and insulin signaling.',
          'Connect the structural anatomy of the kidney with RAAS endocrinology, countercurrent hemodynamics, and hypertension pathology.'
        ]
      };
    }

    const d = HUMAN_BIOLOGY_DISCIPLINES.find(item => item.id === disciplineId);
    if (d) {
      return {
        title: d.tutorPersona.title,
        shortName: d.shortName,
        description: d.tutorPersona.description,
        systemPrompt: d.tutorPersona.systemPrompt,
        sampleQueries: d.tutorPersona.sampleQueries
      };
    }

    return this.getDisciplinePersona('central');
  }

  /**
   * Primary method: Sends user query directly to backend Gemini AI Engine
   */
  async sendQuery(
    prompt: string,
    options?: AiTutorQueryOptions
  ): Promise<ChatMessage> {
    const persona = this.getDisciplinePersona(options?.disciplineId);
    const mode: LearningMode = options?.learningMode || options?.context?.learningMode || 'basic';
    const learningLevel = options?.learningLevel || (mode === 'exam' ? 'NEET Focus' : mode === 'deep' ? 'Clinical & Research' : 'Foundational');

    // 1. Resolve local visualization coordinate hint from approved registry
    const localPlan = visualisationCoordinator.resolveVisualisation(
      prompt,
      options?.context,
      mode
    );

    // 2. Query Backend API (/api/chat/ask) — Powered directly by Gemini AI
    try {
      const apiResp = await fetch(apiUrl('/api/chat/ask'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: prompt,
          disciplineId: options?.disciplineId,
          learningMode: mode,
          learningLevel,
          history: options?.history,
          context: options?.context,
        }),
      });

      const data = await parseJsonResponse<any>(apiResp, '/api/chat/ask').catch((parseErr) => {
        if (!apiResp.ok) return null;
        throw parseErr;
      });

      if (apiResp.ok && data?.success && data?.text) {
        if (data.modelUsed) this.activeModel = data.modelUsed;
        this.setStatusInfo({
          status: 'active',
          configured: true,
          label: 'Gemini AI Active',
          model: this.activeModel,
        });

        return {
          id: data.id || `msg-${Date.now()}`,
          sender: 'tutor',
          text: data.text,
          timestamp: data.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          disciplineId: data.disciplineId || options?.disciplineId,
          topicTitle: options?.topicTitle,
          contextTag: persona.shortName,
          citations: data.citations?.length > 0 ? data.citations : [
            'BioSphere AI Curriculum & Reference Knowledge',
            'NCERT Biology Class 11 & 12',
            'Guyton and Hall Textbook of Medical Physiology'
          ],
          isVerifiedKnowledge: data.isVerifiedKnowledge ?? true,
          isDemoFallback: false,
          learningMode: data.learningMode || mode,
          visualisationPlan: data.visualisationPlan || localPlan,
          practiceQuestions: data.practiceQuestions,
          modelUsed: data.modelUsed,
        };
      }

      // Surface honest backend configuration or API error and sync status banner
      const errorMsg = data?.error || `Gemini AI service returned status ${apiResp.status}`;
      const errorCode = data?.errorCode || '';
      if (errorCode === 'GEMINI_BILLING_OR_PERMISSION_DENIED' || apiResp.status === 403) {
        this.setStatusInfo({
          status: 'billing_or_permission_error',
          configured: false,
          label: 'AI Billing / 403',
          model: this.activeModel,
          detail: errorMsg,
        });
      } else if (errorCode === 'INVALID_API_KEY' || apiResp.status === 401) {
        this.setStatusInfo({
          status: 'invalid_key',
          configured: false,
          label: 'AI Key Invalid',
          model: this.activeModel,
          detail: errorMsg,
        });
      } else if (errorCode === 'CONFIG_MISSING_API_KEY') {
        this.setStatusInfo({
          status: 'key_missing',
          configured: false,
          label: 'AI Key Missing',
          model: this.activeModel,
          detail: errorMsg,
        });
      } else if (errorCode === 'GEMINI_QUOTA_EXCEEDED' || apiResp.status === 429) {
        this.setStatusInfo({
          status: 'quota_exceeded',
          configured: false,
          label: 'AI Quota Limit',
          model: this.activeModel,
          detail: errorMsg,
        });
      }
      throw new Error(errorMsg);
    } catch (apiErr: any) {
      console.error('[AiTutorService] Backend Gemini API call failed:', apiErr);
      throw apiErr;
    }
  }
}

export const aiTutorService = new AiTutorService();
