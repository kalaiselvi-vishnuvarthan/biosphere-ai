import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { QuizAttempt } from '../types/neet';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  streakDays: number;
  completedLessons: string[];
  bookmarkedTopics: string[];
  quizHistory: QuizAttempt[];
}

const LOCAL_STORAGE_KEY = 'biosphere_user_progress_v1';

class UserDataService {
  private supabase: SupabaseClient | null = null;

  constructor() {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (url && key && url.length > 0 && key.length > 0) {
      this.supabase = createClient(url, key);
    }
  }

  isSupabaseConfigured(): boolean {
    return !!this.supabase;
  }

  getProfile(): UserProfile {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to parse local storage profile:', e);
    }

    // Default initial profile
    const defaultProfile: UserProfile = {
      id: 'local-user-1',
      email: 'student@biosphere.ai',
      name: 'BioSphere Scholar',
      streakDays: 3,
      completedLessons: ['cell-biology', 'biomolecules'],
      bookmarkedTopics: ['genetics', 'human-physiology'],
      quizHistory: [
        {
          id: 'demo-quiz-1',
          date: new Date(Date.now() - 86400000).toISOString(),
          topicId: 'cell-biology',
          topicTitle: 'Cell Biology & Organelles',
          totalQuestions: 5,
          score: 4,
          accuracy: 80,
          timeSpentSeconds: 110,
          answers: {},
          incorrectQuestionIds: []
        }
      ]
    };

    this.saveProfile(defaultProfile);
    return defaultProfile;
  }

  saveProfile(profile: UserProfile): void {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {
      console.error('Failed to save profile to localStorage:', e);
    }
  }

  recordQuizAttempt(attempt: QuizAttempt): UserProfile {
    const profile = this.getProfile();
    profile.quizHistory.unshift(attempt);
    // Recalculate streak if activity today
    profile.streakDays = Math.max(profile.streakDays, 1);
    this.saveProfile(profile);
    return profile;
  }

  toggleLessonComplete(lessonId: string): UserProfile {
    const profile = this.getProfile();
    if (profile.completedLessons.includes(lessonId)) {
      profile.completedLessons = profile.completedLessons.filter(id => id !== lessonId);
    } else {
      profile.completedLessons.push(lessonId);
    }
    this.saveProfile(profile);
    return profile;
  }

  toggleBookmark(topicId: string): UserProfile {
    const profile = this.getProfile();
    if (profile.bookmarkedTopics.includes(topicId)) {
      profile.bookmarkedTopics = profile.bookmarkedTopics.filter(id => id !== topicId);
    } else {
      profile.bookmarkedTopics.push(topicId);
    }
    this.saveProfile(profile);
    return profile;
  }
}

export const userDataService = new UserDataService();
