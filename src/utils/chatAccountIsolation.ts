/**
 * Shared client-side helpers for isolating chat history state across accounts,
 * guest sessions, and logouts so stale conversation IDs are never reused.
 */

import type { AuthState } from '../services/authService';
import type { SavedConversationSummary } from '../services/chatHistoryService';

/**
 * Derive a deterministic key representing the currently active account session.
 * Any login, logout, guest switch, or account-to-account switch changes this key.
 */
export function getChatAccountKey(authState: Pick<AuthState, 'isAuthenticated' | 'isGuest' | 'user'>): string {
  const uid = authState.user?.userId || '';
  if (authState.isAuthenticated && !authState.isGuest && uid) {
    return `user:${uid}`;
  }
  if (authState.isGuest && uid) {
    return `guest:${uid}`;
  }
  return 'anon';
}

export function isRegisteredChatAccount(
  authState: Pick<AuthState, 'isAuthenticated' | 'isGuest' | 'user'>
): boolean {
  return Boolean(authState.isAuthenticated && !authState.isGuest && authState.user?.userId);
}

export function verifyConversationOwner(
  conversation: Pick<SavedConversationSummary, 'conversationId' | 'userId'> | null | undefined,
  activeUserId?: string | null
): boolean {
  if (!conversation?.conversationId || !activeUserId) return false;
  return conversation.userId === activeUserId;
}

export function isStaleConversationError(err: any): boolean {
  const status = Number(err?.status);
  if (status === 404 || status === 403) return true;
  const msg = String(err?.message || '');
  return /not found|access denied/i.test(msg);
}

export function formatChatSaveError(err: any, resetStaleId: boolean): string {
  if (resetStaleId) {
    return 'Previous conversation was unavailable for this account. Cleared the old thread — send again to save in a new chat.';
  }
  const detail = String(err?.message || 'Database sync error').trim();
  return `Failed to save message to chat history: ${detail}`;
}
