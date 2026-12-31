/**
 * BioSphere AI — Chat History Client Service
 * 
 * Interacts with backend Database 3 endpoints (/api/chat/*)
 * to persist, retrieve, resume, and manage user conversations.
 */

import { apiUrl, parseJsonResponse } from '../utils/api';

export interface SavedConversationSummary {
  conversationId: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  lastMessagePreview?: string;
}

export interface SavedMessage {
  messageId: string;
  conversationId: string;
  userId: string;
  role: 'user' | 'assistant' | 'tutor';
  content: string;
  createdAt: string;
  metadata?: {
    disciplineId?: string;
    topicTitle?: string;
    contextTag?: string;
    citations?: string[];
    isVerifiedKnowledge?: boolean;
    isDemoFallback?: boolean;
    [key: string]: any;
  } | null;
}

class ChatHistoryService {
  private getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const token = localStorage.getItem('biosphere_session_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  /**
   * Fetch all saved conversations for current authenticated user
   */
  async listConversations(): Promise<SavedConversationSummary[]> {
    try {
      const res = await fetch(apiUrl('/api/chat/conversations'), {
        headers: this.getAuthHeaders(),
        credentials: 'include',
      });

      const data = await parseJsonResponse<any>(res, '/api/chat/conversations').catch((parseErr) => {
        if (!res.ok) return {};
        throw parseErr;
      });

      if (!res.ok) {
        const message = data.error || (res.status === 401 
          ? 'Sign in required to view chat history.'
          : res.status === 403
          ? 'Chat history is available for registered users.'
          : `Failed to fetch conversations (status ${res.status})`);
        const errorObj: any = new Error(message);
        errorObj.status = res.status;
        errorObj.isAuthError = res.status === 401;
        errorObj.isGuestError = res.status === 403;
        throw errorObj;
      }

      return data.conversations || [];
    } catch (err: any) {
      console.warn('[ChatHistoryService] listConversations warning:', err.message);
      throw err;
    }
  }

  /**
   * Fetch a specific conversation with all historical messages in chronological order
   */
  async getConversation(conversationId: string): Promise<{ conversation: SavedConversationSummary; messages: SavedMessage[] } | null> {
    try {
      const endpoint = `/api/chat/conversations/${encodeURIComponent(conversationId)}`;
      const res = await fetch(apiUrl(endpoint), {
        headers: this.getAuthHeaders(),
        credentials: 'include',
      });

      if (res.status === 404) return null;
      const data = await parseJsonResponse<any>(res, endpoint).catch((parseErr) => {
        if (!res.ok) return {};
        throw parseErr;
      });
      if (!res.ok) {
        const errorObj: any = new Error(data.error || `Failed to load conversation (status ${res.status})`);
        errorObj.status = res.status;
        throw errorObj;
      }

      return {
        conversation: data.conversation,
        messages: data.messages || [],
      };
    } catch (err: any) {
      console.error('[ChatHistoryService] getConversation error:', err);
      throw err;
    }
  }

  /**
   * Create a new conversation on the user's permanent database shard
   */
  async createConversation(params: {
    conversationId?: string;
    title?: string;
    initialMessage?: {
      messageId?: string;
      role: 'user' | 'assistant';
      content: string;
      metadata?: any;
    };
  }): Promise<SavedConversationSummary> {
    const res = await fetch(apiUrl('/api/chat/conversations'), {
      method: 'POST',
      headers: this.getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify(params),
    });

    const data = await parseJsonResponse<any>(res, '/api/chat/conversations').catch((parseErr) => {
      if (!res.ok) return {};
      throw parseErr;
    });
    if (!res.ok) {
      const errorObj: any = new Error(data.error || 'Failed to create conversation on database');
      errorObj.status = res.status;
      throw errorObj;
    }

    return data.conversation;
  }

  /**
   * Append a user or assistant message to an existing conversation
   */
  async appendMessage(conversationId: string, message: {
    messageId?: string;
    role: 'user' | 'assistant';
    content: string;
    metadata?: any;
  }): Promise<SavedMessage> {
    if (!conversationId || !conversationId.trim()) {
      const errorObj: any = new Error('Conversation ID is required before appending a message.');
      errorObj.status = 400;
      throw errorObj;
    }
    const endpoint = `/api/chat/conversations/${encodeURIComponent(conversationId)}/messages`;
    const res = await fetch(apiUrl(endpoint), {
      method: 'POST',
      headers: this.getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify(message),
    });

    const data = await parseJsonResponse<any>(res, endpoint).catch((parseErr) => {
      if (!res.ok) return {};
      throw parseErr;
    });
    if (!res.ok) {
      const errorObj: any = new Error(data.error || `Failed to append message (status ${res.status})`);
      errorObj.status = res.status;
      throw errorObj;
    }

    return data.message;
  }

  /**
   * Update conversation title
   */
  async updateTitle(conversationId: string, title: string): Promise<SavedConversationSummary> {
    const endpoint = `/api/chat/conversations/${encodeURIComponent(conversationId)}`;
    const res = await fetch(apiUrl(endpoint), {
      method: 'PATCH',
      headers: this.getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify({ title }),
    });

    const data = await parseJsonResponse<any>(res, endpoint).catch((parseErr) => {
      if (!res.ok) return {};
      throw parseErr;
    });
    if (!res.ok) {
      const errorObj: any = new Error(data.error || 'Failed to update conversation title');
      errorObj.status = res.status;
      throw errorObj;
    }

    return data.conversation;
  }

  /**
   * Delete conversation and all its messages
   */
  async deleteConversation(conversationId: string): Promise<boolean> {
    const endpoint = `/api/chat/conversations/${encodeURIComponent(conversationId)}`;
    const res = await fetch(apiUrl(endpoint), {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
      credentials: 'include',
    });

    if (!res.ok) {
      const err = await parseJsonResponse<any>(res, endpoint).catch(() => ({}));
      const errorObj: any = new Error(err.error || 'Failed to delete conversation');
      errorObj.status = res.status;
      throw errorObj;
    }

    return true;
  }

  /**
   * Submit optional feedback on an AI message
   */
  async submitFeedback(conversationId: string, messageId: string, rating: 'positive' | 'negative', comment?: string) {
    try {
      const res = await fetch(apiUrl('/api/chat/feedback'), {
        method: 'POST',
        headers: this.getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({ conversationId, messageId, rating, comment }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}

export const chatHistoryService = new ChatHistoryService();
