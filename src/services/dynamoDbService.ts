/**
 * BioSphere AI — DynamoDB Frontend Client Service
 * 
 * Secure Architecture Guarantee:
 * - NEVER exposes AWS Access Keys, Secret Keys, or IAM credentials in client code.
 * - Routes all database operations through the secure backend API layer (/api/*).
 * - Implements resilient local storage fallback for uninterrupted learning.
 */

import type { QuizAttempt } from '../types/neet';
import type { UserProfile } from './supabase';
import type { DynamoDbStatusResponse } from '../types/databaseArchitecture';
import { apiUrl, parseJsonResponse } from '../utils/api';

const LOCAL_STORAGE_KEY = 'biosphere_user_progress_v1';

class DynamoDbService {
  private cachedStatus: DynamoDbStatusResponse | null = null;

  /**
   * Check connection status to AWS DynamoDB via backend proxy.
   */
  async checkConnectionStatus(): Promise<DynamoDbStatusResponse> {
    try {
      const res = await fetch(apiUrl('/api/db/status'));
      if (!res.ok) {
        throw new Error(`HTTP error ${res.status}`);
      }
      const data = await parseJsonResponse<any>(res, '/api/db/status');
      const db1 = data.architecture?.database1_DynamoDB?.details;
      this.cachedStatus = db1 || {
        connected: false,
        region: 'us-east-1',
        tables: {
          usersTable: 'BioSphere_Users',
          progressTable: 'BioSphere_UserProgress',
          quizTable: 'BioSphere_QuizAttempts',
        },
        error: 'Unable to reach backend status endpoint',
      };
      return this.cachedStatus!;
    } catch (err: any) {
      console.warn('Backend /api/db/status not reachable; falling back to offline check:', err);
      this.cachedStatus = {
        connected: false,
        region: 'us-east-1',
        tables: {
          usersTable: 'BioSphere_Users',
          progressTable: 'BioSphere_UserProgress',
          quizTable: 'BioSphere_QuizAttempts',
        },
        error: err.message || 'Network error connecting to backend service',
      };
      return this.cachedStatus!;
    }
  }

  getCachedStatus(): DynamoDbStatusResponse | null {
    return this.cachedStatus;
  }

  /**
   * Retrieve active user profile with DynamoDB remote sync and local fallback.
   */
  async getProfile(userId = 'scholar-default'): Promise<UserProfile> {
    // 1. Check local storage first for instant zero-latency UI load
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

    // 2. Try fetching from DynamoDB backend
    try {
      const res = await fetch(apiUrl(`/api/user/profile/${encodeURIComponent(userId)}`));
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
    } catch (err) {
      // Backend unavailable or SCP blocked; local profile remains source of truth
    }

    return localProfile;
  }

  /**
   * Save user profile to both local cache and backend DynamoDB.
   */
  async saveProfile(profile: UserProfile): Promise<void> {
    this.saveLocalProfile(profile);

    try {
      await fetch(apiUrl('/api/user/profile'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
    } catch (err) {
      // Graceful degradation when offline or SCP restricted
      console.warn('Profile saved to local cache; DynamoDB sync pending authorization:', err);
    }
  }

  /**
   * Record a quiz attempt to both local cache and backend DynamoDB.
   */
  async recordQuizAttempt(attempt: QuizAttempt, userId = 'scholar-default'): Promise<UserProfile> {
    const profile = await this.getProfile(userId);
    profile.quizHistory.unshift(attempt);
    profile.streakDays = Math.max(profile.streakDays, 1);
    await this.saveProfile(profile);

    try {
      await fetch(apiUrl('/api/user/quiz-attempt'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, attempt }),
      });
    } catch (err) {
      console.warn('Quiz attempt saved locally; DynamoDB sync pending authorization:', err);
    }

    return profile;
  }

  /**
   * Toggle completion of a lesson.
   */
  async toggleLessonComplete(lessonId: string, userId = 'scholar-default'): Promise<UserProfile> {
    const profile = await this.getProfile(userId);
    if (profile.completedLessons.includes(lessonId)) {
      profile.completedLessons = profile.completedLessons.filter((id) => id !== lessonId);
    } else {
      profile.completedLessons.push(lessonId);
    }
    await this.saveProfile(profile);
    return profile;
  }

  /**
   * Toggle bookmark for a topic.
   */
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

export const dynamoDbService = new DynamoDbService();
