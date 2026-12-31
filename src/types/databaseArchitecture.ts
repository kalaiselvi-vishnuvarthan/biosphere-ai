/**
 * BioSphere AI — Turso Database Architecture Type Definitions
 *
 * Turso (libSQL) is the sole persistent database provider covering:
 * 1. Application Backend: Users, identities, OTP verifications, sessions, rate limits, profiles, progress & quizzes
 * 2. Scientific Knowledge Base (optional K-1..K-10 curriculum shards)
 * 3. Chat History & Training Data (conversations, messages, feedback, usage events)
 */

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
  progressKey: string;
  entityType: 'lesson' | 'discipline' | 'concept';
  entityId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progressPercentage: number;
  timeSpentSeconds: number;
  lastAccessedAt: string;
}

export interface UserQuizAttemptDocument {
  userId: string;
  attemptId: string;
  topicId: string;
  topicTitle: string;
  totalQuestions: number;
  score: number;
  accuracy: number;
  timeSpentSeconds: number;
  incorrectQuestionIds: string[];
  submittedAt: string;
}

export interface TursoDbStatusResponse {
  connected: boolean;
  provider: string;
  tables: string[];
  error?: string;
}
