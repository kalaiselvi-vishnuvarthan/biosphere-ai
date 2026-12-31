/**
 * BioSphere AI — Turso Frontend Database Client Service
 *
 * Secure Architecture Guarantee:
 * - Never exposes database tokens or credentials in client code.
 * - Routes all database operations through the backend API layer (/api/*).
 * - Implements local cache fallback for instant UI loading and offline resilience.
 */

import type { QuizAttempt } from '../types/neet';
import type { UserProfile } from './supabase';
import type { TursoDbStatusResponse } from '../types/databaseArchitecture';
import { apiUrl, parseJsonResponse } from '../utils/api';

const LOCAL_STORAGE_KEY = 'biosphere_user_progress_v1';

function buildAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  try {
    const token = localStorage.getItem('biosphere_session_token');
    if (token) headers.Authorization = `Bearer ${token}`;
  } catch {
    // ignore storage access issues
  }
  return headers;
}

class TursoDbService {
  private cachedStatus: TursoDbStatusResponse | null = null;

  async checkConnectionStatus(): Promise<TursoDbStatusResponse> {
    try {
      const res = await fetch(apiUrl('/api/db/status'), { credentials: 'include' });
      if (!res.ok) {
        throw new Error(`HTTP error ${res.status}`);
      }
      const data = await parseJsonResponse<any>(res, '/api/db/status');
      const db1 = data.architecture?.database1_TursoAuthAndApp;
      this.cachedStatus = db1
        ? {
            connected: Boolean(db1.connected),
            provider: db1.name || 'Turso (libSQL)',
            tables: db1.tables || [],
            error: db1.error || undefined,
          }
        : {
            connected: false,
            provider: 'Turso (libSQL)',
            tables: [],
            error: 'Unable to reach backend status endpoint',
          };
      return this.cachedStatus;
    } catch (err: any) {
      console.warn('Backend /api/db/status not reachable; falling back to offline check:', err);
      this.cachedStatus = {
        connected: false,
        provider: 'Turso (libSQL)',
        tables: [],
        error: err.message || 'Network error connecting to backend service',
      };
      return this.cachedStatus;
    }
  }

  getCachedStatus(): TursoDbStatusResponse | null {
    return this.cachedStatus;
  }

  async getProfile(userId = 'scholar-default'): Promise<UserProfile> {
    let localProfile: UserProfile | null = null;
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        localProfile = JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to parse local profile:', e);
    }

    if (!localProfile) {
      localProfile = {
        id: userId,
        email: 'scholar@biosphere.ai',
        name: 'BioSphere Scholar',
        streakDays: 3,
        completedLessons: ['cell-biology', 'biomolecules', 'neuro-01'],
        bookmarkedTopics: ['genetics', 'human-physiology', 'immunology'],
        quizHistory: [
          {
            id: 'init-attempt-1',
            date: new Date(Date.now() - 86400000).toISOString(),
            topicId: 'cell-biology',
            topicTitle: 'Cell Biology & Organelles',
            totalQuestions: 5,
            score: 4,
            accuracy: 80,
            timeSpentSeconds: 120,
            answers: {},
            incorrectQuestionIds: [],
          },
        ],
      };
      this.saveLocalProfile(localProfile);
    }

    try {
      const res = await fetch(apiUrl(`/api/user/profile/${encodeURIComponent(userId)}`), {
        credentials: 'include',
        headers: buildAuthHeaders(),
      });
      if (res.ok) {
        const json = await parseJsonResponse<any>(res, `/api/user/profile/${userId}`);
        if (json.success && json.profile) {
          const merged: UserProfile = {
            ...localProfile,
            ...json.profile,
            id: userId,
          };
          this.saveLocalProfile(merged);
          return merged;
        }
      }
    } catch {
      // Backend unavailable; local profile remains intact
    }

    return localProfile;
  }

  async saveProfile(profile: UserProfile): Promise<void> {
    this.saveLocalProfile(profile);

    try {
      await fetch(apiUrl('/api/user/profile'), {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(),
        body: JSON.stringify(profile),
      });
    } catch (err) {
      console.warn('Profile saved to local cache; Turso sync pending:', err);
    }
  }

  async recordQuizAttempt(attempt: QuizAttempt, userId = 'scholar-default'): Promise<UserProfile> {
    const profile = await this.getProfile(userId);
    profile.quizHistory.unshift(attempt);
    profile.streakDays = Math.max(profile.streakDays, 1);
    await this.saveProfile(profile);

    try {
      await fetch(apiUrl('/api/user/quiz-attempt'), {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(),
        body: JSON.stringify({ userId, attempt }),
      });
    } catch (err) {
      console.warn('Quiz attempt saved locally; Turso sync pending:', err);
    }

    return profile;
  }

  async toggleLessonComplete(lessonId: string, userId = 'scholar-default'): Promise<UserProfile> {
    const profile = await this.getProfile(userId);
    const completed = !profile.completedLessons.includes(lessonId);
    if (completed) {
      profile.completedLessons.push(lessonId);
    } else {
      profile.completedLessons = profile.completedLessons.filter((id) => id !== lessonId);
    }
    await this.saveProfile(profile);

    try {
      await fetch(apiUrl('/api/user/progress'), {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(),
        body: JSON.stringify({
          userId,
          progress: {
            progressKey: `lesson:${lessonId}`,
            entityType: 'lesson',
            entityId: lessonId,
            status: completed ? 'completed' : 'not_started',
            progressPercentage: completed ? 100 : 0,
          },
        }),
      });
    } catch {
      // ignore offline error
    }

    return profile;
  }

  async toggleBookmark(topicId: string, userId = 'scholar-default'): Promise<UserProfile> {
    const profile = await this.getProfile(userId);
    if (profile.bookmarkedTopics.includes(topicId)) {
      profile.bookmarkedTopics = profile.bookmarkedTopics.filter((id) => id !== topicId);
    } else {
      profile.bookmarkedTopics.push(topicId);
    }
    await this.saveProfile(profile);
    return profile;
  }

  private saveLocalProfile(profile: UserProfile) {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }
}

export const tursoDbService = new TursoDbService();

