/**
 * BioSphere AI — Chat History Client Service
 * 
 * Interacts with backend Database 3 endpoints (/api/chat/*)
 * to persist, retrieve, resume, and manage user conversations.
 */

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
      const res = await fetch('/api/chat/conversations', {
        headers: this.getAuthHeaders(),
        credentials: 'include',
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const message = err.error || (res.status === 401 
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

      const data = await res.json();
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
      const res = await fetch(`/api/chat/conversations/${encodeURIComponent(conversationId)}`, {
        headers: this.getAuthHeaders(),
        credentials: 'include',
      });

      if (res.status === 404) return null;
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Failed to load conversation (status ${res.status})`);
      }

      const data = await res.json();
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
    const res = await fetch('/api/chat/conversations', {
      method: 'POST',
      headers: this.getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify(params),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to create conversation on database');
    }

    const data = await res.json();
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
    const res = await fetch(`/api/chat/conversations/${encodeURIComponent(conversationId)}/messages`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify(message),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to append message');
    }

    const data = await res.json();
    return data.message;
  }

  /**
   * Update conversation title
   */
  async updateTitle(conversationId: string, title: string): Promise<SavedConversationSummary> {
    const res = await fetch(`/api/chat/conversations/${encodeURIComponent(conversationId)}`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify({ title }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update conversation title');
    }

    const data = await res.json();
    return data.conversation;
  }

  /**
   * Delete conversation and all its messages
   */
  async deleteConversation(conversationId: string): Promise<boolean> {
    const res = await fetch(`/api/chat/conversations/${encodeURIComponent(conversationId)}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
      credentials: 'include',
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to delete conversation');
    }

    return true;
  }

  /**
   * Submit optional feedback on an AI message
   */
  async submitFeedback(conversationId: string, messageId: string, rating: 'positive' | 'negative', comment?: string) {
    try {
      const res = await fetch('/api/chat/feedback', {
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
