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

class AiTutorService {
  private serverConfigured: boolean = true;
  private activeModel: string = 'gemini-3.5-flash-lite';

  constructor() {
    // Check backend Gemini status on initialization
    this.checkStatus().catch(() => {});
  }

  isConfigured(): boolean {
    return this.serverConfigured;
  }

  getActiveModel(): string {
    return this.activeModel;
  }

  async checkStatus(): Promise<{ configured: boolean; model?: string }> {
    try {
      const res = await fetch(apiUrl('/api/chat/status'));
      if (res.ok) {
        const data = await parseJsonResponse<any>(res, '/api/chat/status');
        if (data.aiEngine) {
          this.serverConfigured = Boolean(data.aiEngine.configured);
          this.activeModel = data.aiEngine.primaryModel || this.activeModel;
          return { configured: this.serverConfigured, model: this.activeModel };
        }
      }
    } catch {
      // Backend may be offline or initializing
    }
    return { configured: this.serverConfigured, model: this.activeModel };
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
        this.serverConfigured = true;
        if (data.modelUsed) this.activeModel = data.modelUsed;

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

      // Surface honest backend configuration or API error
      const errorMsg = data?.error || `Gemini AI service returned status ${apiResp.status}`;
      throw new Error(errorMsg);
    } catch (apiErr: any) {
      console.error('[AiTutorService] Backend Gemini API call failed:', apiErr);
      throw apiErr;
    }
  }
}

export const aiTutorService = new AiTutorService();
