/**
 * BioSphere AI — Authentication Client Service
 * 
 * Features:
 * - Manages session state across the application
 * - Coordinates with secure backend /api/auth/* endpoints
 * - Supports Guest Mode, Account Registration, Login, and Password Recovery
 */

import { apiUrl, fetchApiJson, parseJsonResponse } from '../utils/api';

export interface AuthUser {
  userId: string;
  email: string;
  fullName: string;
  streakDays?: number;
  roles: string[];
  isGuest: boolean;
  registrationSequence?: number;
  shardNumber?: number;
  preferences?: {
    theme?: string;
    difficultyLevel?: string;
    voiceEnabled?: boolean;
    autoRotate3D?: boolean;
  };
}

export interface SavedAccount {
  user: AuthUser;
  sessionToken?: string;
  savedAt: string;
}

export type AuthState = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  loading: boolean;
};

type AuthListener = (state: AuthState) => void;

const SESSION_TOKEN_KEY = 'biosphere_session_token';
const GUEST_FLAG_KEY = 'biosphere_guest_active';

class AuthService {
  private state: AuthState = {
    user: null,
    isAuthenticated: false,
    isGuest: false,
    loading: true,
  };

  private listeners: Set<AuthListener> = new Set();

  private saveOtpToken(type: 'register' | 'password_reset', email: string, token?: string) {
    if (!token) return;
    try {
      sessionStorage.setItem(`biosphere_otp_token:${type}:${email.trim().toLowerCase()}`, token);
    } catch {}
  }

  private getOtpToken(type: 'register' | 'password_reset', email: string): string | undefined {
    try {
      return sessionStorage.getItem(`biosphere_otp_token:${type}:${email.trim().toLowerCase()}`) || undefined;
    } catch {
      return undefined;
    }
  }

  private clearOtpToken(type: 'register' | 'password_reset', email: string) {
    try {
      sessionStorage.removeItem(`biosphere_otp_token:${type}:${email.trim().toLowerCase()}`);
    } catch {}
  }

  constructor() {
    this.restoreSession();
  }

  getState(): AuthState {
    return this.state;
  }

  subscribe(listener: AuthListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.state));
  }

  private setState(partial: Partial<AuthState>) {
    this.state = { ...this.state, ...partial };
    this.notify();
  }

  /**
   * Restore session on initial load or refresh
   */
  async restoreSession(): Promise<AuthState> {
    this.setState({ loading: true });

    try {
      const token = localStorage.getItem(SESSION_TOKEN_KEY);
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const { response: res, data: json } = await fetchApiJson<any>('/api/auth/me', {
        headers,
        credentials: 'include',
      });

      if (res.ok) {
        if (json.authenticated && json.user) {
          const user: AuthUser = {
            ...json.user,
            isGuest: Boolean(json.isGuest),
          };
          this.setState({
            user,
            isAuthenticated: !user.isGuest,
            isGuest: user.isGuest,
            loading: false,
          });
          return this.state;
        }
      }
    } catch (err) {
      console.warn('Failed to restore remote session; checking guest flag:', err);
    }

    // Check if guest was active previously
    const wasGuest = localStorage.getItem(GUEST_FLAG_KEY) === 'true';
    if (wasGuest) {
      const guestUser: AuthUser = {
        userId: 'guest_local',
        email: '',
        fullName: 'Guest Explorer',
        roles: ['guest'],
        isGuest: true,
      };
      this.setState({
        user: guestUser,
        isAuthenticated: false,
        isGuest: true,
        loading: false,
      });
      return this.state;
    }

    this.setState({ user: null, isAuthenticated: false, isGuest: false, loading: false });
    return this.state;
  }

  /**
   * Step 1 of Registration: Request Verification Code via Gmail
   */
  async requestRegistrationCode(payload: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
  }): Promise<{ success: boolean; message?: string; error?: string; devNote?: string; devOtp?: string }> {
    try {
      const { response: res, data } = await fetchApiJson<any>('/api/auth/register/request-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        return { success: false, error: data.error || 'Registration failed.' };
      }
      this.saveOtpToken('register', payload.email, data.otpToken);
      return { success: true, message: data.message, devNote: data.devNote, devOtp: data.devOtp };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error submitting registration.' };
    }
  }

  /**
   * Step 2 of Registration: Verify code and activate account
   */
  async verifyRegistrationCode(
    payloadOrEmail: { email: string; code: string; fullName?: string; password?: string; confirmPassword?: string } | string,
    codeArg?: string
  ): Promise<{ success: boolean; user?: AuthUser; message?: string; error?: string }> {
    try {
      const baseBody = typeof payloadOrEmail === 'string'
        ? { email: payloadOrEmail, code: codeArg || '' }
        : payloadOrEmail;
      const body = {
        ...baseBody,
        otpToken: this.getOtpToken('register', baseBody.email),
      };

      const { response: res, data } = await fetchApiJson<any>('/api/auth/register/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        return { success: false, error: data.error || 'Verification failed.' };
      }
      this.clearOtpToken('register', baseBody.email);

      if (data.user) {
        if (data.sessionToken) {
          localStorage.setItem(SESSION_TOKEN_KEY, data.sessionToken);
        }
        localStorage.removeItem(GUEST_FLAG_KEY);
        this.addSavedAccount(data.user, data.sessionToken);
        this.setState({
          user: data.user,
          isAuthenticated: true,
          isGuest: false,
          loading: false,
        });
      }

      return { success: true, user: data.user, message: data.message };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error verifying code.' };
    }
  }

  /**
   * Verify registration OTP inline
   */
  async verifyRegistrationOtp(email: string, code: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const { response: res, data } = await fetchApiJson<any>('/api/auth/register/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, otpToken: this.getOtpToken('register', email) }),
      });
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to verify OTP.' };
      }
      this.saveOtpToken('register', email, data.otpToken);
      return { success: true, message: data.message };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error verifying OTP.' };
    }
  }

  /**
   * Resend verification code with cooldown
   */
  async resendCode(email: string, type: 'register' | 'password_reset' = 'register'): Promise<{ success: boolean; message?: string; error?: string; devOtp?: string }> {
    try {
      const { response: res, data } = await fetchApiJson<any>('/api/auth/resend-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, type, otpToken: this.getOtpToken(type, email) }),
      });
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to resend code.' };
      }
      this.saveOtpToken(type, email, data.otpToken);
      return { success: true, message: data.message, devOtp: data.devOtp };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error resending code.' };
    }
  }

  /**
   * Log In with real email and password
   */
  async login(email: string, password: string): Promise<{ success: boolean; user?: AuthUser; error?: string; isPendingVerification?: boolean; email?: string }> {
    try {
      const trimmed = email.trim();
      const { response: res, data } = await fetchApiJson<any>('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: trimmed,
          password,
        }),
      });
      if (!res.ok) {
        return {
          success: false,
          error: data.error || 'Login failed.',
          isPendingVerification: data.isPendingVerification,
          email: data.email,
        };
      }

      if (data.sessionToken) {
        localStorage.setItem(SESSION_TOKEN_KEY, data.sessionToken);
      }
      localStorage.removeItem(GUEST_FLAG_KEY);

      const user: AuthUser = {
        ...data.user,
        isGuest: false,
      };

      this.addSavedAccount(user, data.sessionToken);

      this.setState({
        user,
        isAuthenticated: true,
        isGuest: false,
        loading: false,
      });

      return { success: true, user };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error during login.' };
    }
  }

  /**
   * Continue as Guest
   */
  async continueAsGuest(): Promise<{ success: boolean; user: AuthUser }> {
    try {
      const res = await fetch(apiUrl('/api/auth/guest'), {
        method: 'POST',
        credentials: 'include',
      });
      if (res.ok) {
        const data = await parseJsonResponse<any>(res, '/api/auth/guest');
        if (data.sessionToken) {
          localStorage.setItem(SESSION_TOKEN_KEY, data.sessionToken);
        }
      }
    } catch (e) {
      // offline fallback
    }

    localStorage.setItem(GUEST_FLAG_KEY, 'true');

    const guestUser: AuthUser = {
      userId: `guest_${Math.random().toString(36).substring(2, 9)}`,
      email: '',
      fullName: 'Guest Explorer',
      roles: ['guest'],
      isGuest: true,
      streakDays: 1,
      preferences: { theme: 'dark', difficultyLevel: 'foundation' },
    };

    this.setState({
      user: guestUser,
      isAuthenticated: false,
      isGuest: true,
      loading: false,
    });

    return { success: true, user: guestUser };
  }

  /**
   * Step 1 of Password Reset: Request Code
   */
  async requestPasswordReset(email: string): Promise<{ success: boolean; message: string; error?: string; devOtp?: string }> {
    try {
      const { response: res, data } = await fetchApiJson<any>('/api/auth/forgot-password/request-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        return { success: false, message: '', error: data.error || 'Failed to request reset.' };
      }
      this.saveOtpToken('password_reset', email, data.otpToken);
      return { success: true, message: data.message, devOtp: data.devOtp };
    } catch (err: any) {
      return { success: false, message: '', error: err.message || 'Network error.' };
    }
  }

  /**
   * Step 2 of Password Reset: Verify reset OTP inline
   */
  async verifyPasswordResetOtp(email: string, code: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const { response: res, data } = await fetchApiJson<any>('/api/auth/forgot-password/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, otpToken: this.getOtpToken('password_reset', email) }),
      });
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to verify reset OTP.' };
      }
      this.saveOtpToken('password_reset', email, data.otpToken);
      return { success: true, message: data.message };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error verifying reset OTP.' };
    }
  }

  /**
   * Step 3 of Password Reset: Set new password and finish reset
   */
  async verifyAndResetPassword(payload: {
    email: string;
    code: string;
    newPassword: string;
    confirmNewPassword: string;
  }): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const { response: res, data } = await fetchApiJson<any>('/api/auth/forgot-password/verify-and-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          otpToken: this.getOtpToken('password_reset', payload.email),
        }),
      });
      if (!res.ok) {
        return { success: false, error: data.error || 'Password reset failed.' };
      }
      this.clearOtpToken('password_reset', payload.email);
      return { success: true, message: data.message };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error.' };
    }
  }

  /**
   * Log Out
   */
  async logout(): Promise<void> {
    try {
      const token = localStorage.getItem(SESSION_TOKEN_KEY);
      await fetch(apiUrl('/api/auth/logout'), {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: 'include',
      });
    } catch (e) {
      // ignore
    }

    localStorage.removeItem(SESSION_TOKEN_KEY);
    localStorage.removeItem(GUEST_FLAG_KEY);

    this.setState({
      user: null,
      isAuthenticated: false,
      isGuest: false,
      loading: false,
    });
  }

  /**
   * Multi-Account Management
   */
  getSavedAccounts(): SavedAccount[] {
    try {
      const raw = localStorage.getItem('biosphere_saved_accounts');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  addSavedAccount(user: AuthUser, sessionToken?: string) {
    if (user.isGuest || !user.email) return;
    const existing = this.getSavedAccounts().filter(
      (a) => a.user.email.toLowerCase() !== user.email.toLowerCase()
    );
    existing.unshift({
      user,
      sessionToken,
      savedAt: new Date().toISOString(),
    });
    localStorage.setItem('biosphere_saved_accounts', JSON.stringify(existing.slice(0, 5)));
  }

  removeSavedAccount(email: string) {
    const remaining = this.getSavedAccounts().filter(
      (a) => a.user.email.toLowerCase() !== email.toLowerCase()
    );
    localStorage.setItem('biosphere_saved_accounts', JSON.stringify(remaining));
  }

  async switchAccount(saved: SavedAccount): Promise<boolean> {
    try {
      const { response: res, data } = await fetchApiJson<any>('/api/auth/switch-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          sessionToken: saved.sessionToken,
          email: saved.user.email,
        }),
      });
      if (res.ok && data.success && data.user) {
        if (data.sessionToken) {
          localStorage.setItem(SESSION_TOKEN_KEY, data.sessionToken);
        }
        localStorage.removeItem(GUEST_FLAG_KEY);

        const switchedUser: AuthUser = {
          ...data.user,
          isGuest: false,
        };

        this.addSavedAccount(switchedUser, data.sessionToken || saved.sessionToken);

        this.setState({
          user: switchedUser,
          isAuthenticated: true,
          isGuest: false,
          loading: false,
        });

        return true;
      }
    } catch (err) {
      console.warn('Switch account API error, falling back to restoreSession:', err);
    }

    if (saved.sessionToken) {
      localStorage.setItem(SESSION_TOKEN_KEY, saved.sessionToken);
      localStorage.removeItem(GUEST_FLAG_KEY);
      const state = await this.restoreSession();
      if (state.isAuthenticated && state.user?.email.toLowerCase() === saved.user.email.toLowerCase()) {
        return true;
      }
    }

    return false;
  }
}

export const authService = new AuthService();
