/**
 * BioSphere AI — Three-Database Architecture Type Definitions
 * 
 * Defines the contracts and separation of concerns for:
 * 1. Database 1: AWS DynamoDB (Application Backend - Connected)
 * 2. Database 2: Oracle Autonomous Database with Vector Support (Scientific Knowledge Base - Planned Phase)
 * 3. Database 3: Oracle Autonomous Database (AI Interaction & Training Data - Planned Phase)
 */

// ============================================================================
// 1. DATABASE 1 — AWS DynamoDB (Application Backend)
// ============================================================================

export interface UserProfileDocument {
  userId: string;
  email: string;
  name: string;
  avatarUrl?: string;
  streakDays: number;
  lastActiveDate: string;
  preferences: {
    theme?: 'dark' | 'light';
    difficultyLevel?: 'all' | 'foundation' | 'advanced' | 'clinical' | 'research';
    voiceEnabled?: boolean;
    autoRotate3D?: boolean;
  };
  completedLessons: string[];
  bookmarkedTopics: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UserProgressDocument {
  userId: string;
  progressKey: string; // e.g., "lesson:neuro-01" or "discipline:neuroscience"
  entityType: 'lesson' | 'discipline' | 'concept';
  entityId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progressPercentage: number;
  timeSpentSeconds: number;
  lastAccessedAt: string;
}

export interface UserQuizAttemptDocument {
  userId: string;
  attemptId: string; // ISO timestamp or UUID
  topicId: string;
  topicTitle: string;
  totalQuestions: number;
  score: number;
  accuracy: number;
  timeSpentSeconds: number;
  incorrectQuestionIds: string[];
  submittedAt: string;
}

export interface DynamoDbStatusResponse {
  connected: boolean;
  region: string;
  tables: {
    usersTable: string;
    progressTable: string;
    quizTable: string;
  };
  error?: string;
  errorCode?: string;
  errorDetails?: string;
  accountArn?: string;
  scpDenial?: boolean;
  remediation?: string;
}

// ============================================================================
// 2. DATABASE 2 — Oracle Autonomous Database with Vector Support
//    (Scientific Knowledge Base — Planned Future Phase)
// ============================================================================

export interface ScientificKnowledgeDocument {
  id: string;
  disciplineId: string;
  title: string;
  content: string;
  embeddingVector?: number[]; // Vector embedding for cosine similarity / vector search
  chunkIndex?: number;
  sourceType: 'peer_reviewed_journal' | 'openstax_biology' | 'pubmed_central' | 'nih_nlm' | 'verified_curriculum';
  sourceCitation: string;
  license: string;
  verificationStatus: 'verified' | 'pending_review' | 'flagged';
  tags: string[];
  verifiedByExpert?: string;
  lastVerifiedAt: string;
}

export interface VectorKnowledgeSearchParams {
  query: string;
  disciplineId?: string;
  topK: number;
  similarityThreshold?: number;
}

export interface VectorKnowledgeSearchResult {
  document: ScientificKnowledgeDocument;
  similarityScore: number;
  relevantSnippet: string;
}

// ============================================================================
// 3. DATABASE 3 — Oracle Autonomous Database
//    (AI Interaction and Training Data — Planned Future Phase)
// ============================================================================

export interface AiInteractionRecord {
  interactionId: string;
  sessionTokenHash: string; // Pseudonymized / non-identifiable user reference
  timestamp: string;
  disciplineId: string;
  topicContext?: string;
  promptText: string;
  responseText: string;
  modelIdentifier: string; // e.g. "gemini-2.5-pro", "gemini-flash"
  tokensInput?: number;
  tokensOutput?: number;
  latencyMs?: number;
  userRating?: 1 | 2 | 3 | 4 | 5;
  feedbackCategory?: 'accurate' | 'inaccurate' | 'hallucination' | 'clarity_issue' | 'other';
  feedbackComment?: string;
  curationStatus: 'unreviewed' | 'approved_for_eval' | 'discarded' | 'anonymized_for_training';
  privacyLevel: 'standard_educational' | 'opt_out';
}

// High-level system architecture status summary
export interface ThreeDatabaseArchitectureStatus {
  database1_DynamoDB: {
    role: 'Application Backend';
    status: 'configured_with_client_failover';
    region: string;
    tables: string[];
    liveConnectionVerified: boolean;
    diagnosticMessage?: string;
  };
  database2_OracleVector: {
    role: 'Scientific Knowledge Base (Vector Support)';
    status: 'planned_later_phase';
    connectionActive: false;
    note: 'Will store verified human biology literature, text embeddings, and RAG retrieval vectors.';
  };
  database3_OracleInteraction: {
    role: 'AI Interaction & Training Data';
    status: 'planned_later_phase';
    connectionActive: false;
    note: 'Will store privacy-controlled prompt/response telemetry, token metrics, and curated fine-tuning datasets.';
  };
}
