/**
 * BioSphere AI — Database 3: Chat History & Training Data API Router
 * 
 * Endpoints for managing conversations, messages, feedback, and usage events.
 * Strictly verifies authenticated session ownership and uses the user's permanent Turso shard.
 */

import express from 'express';
import { getSession, findUserById } from './authDynamo.mjs';
import { calculateShardNumber, checkAllTursoHealth, getChatDatabaseForUser, getShardConfig } from './tursoClient.mjs';
import { cleanEnvValue, getSafeAwsCredentials } from './envConfig.mjs';
import {
  listConversations,
  getConversationWithMessages,
  createConversation,
  saveMessage,
  updateConversationTitle,
  deleteConversation,
  recordFeedback,
  recordUsageEvent,
} from './chatService.mjs';
import { scientificAiService } from './aiService.mjs';

export const chatRouter = express.Router();

const COOKIE_NAME = 'biosphere_session';

/**
 * POST /api/chat/ask
 * Primary intelligent scientific QA endpoint
 * Executes intent detection, K-1..K-10 RAG retrieval, visualization matching, and answer generation.
 */
chatRouter.post('/ask', async (req, res) => {
  try {
    const { query, disciplineId, learningMode, learningLevel, history, context } = req.body || {};
    if (!query || !query.trim()) {
      return res.status(400).json({ success: false, error: 'Query is required.' });
    }

    const response = await scientificAiService.processQuery({
      query: query.trim(),
      disciplineId,
      learningMode,
      learningLevel,
      history,
      context,
    });

    res.json({
      success: true,
      ...response,
    });
  } catch (err) {
    console.error('[BioSphere AI Chat] Error in /api/chat/ask:', err);
    const statusCode = err.statusCode || (err.code === 'CONFIG_MISSING_API_KEY' ? 503 : 500);
    res.status(statusCode).json({
      success: false,
      error: err.message || 'An error occurred processing the scientific query with Gemini AI.',
      errorCode: err.code || 'AI_PROCESSING_ERROR',
      ...(err.details ? { details: err.details } : {}),
    });
  }
});

/**
 * Authentication & Shard Authorization Middleware
 * Resolves authoritative userId and permanent shardNumber from trusted session.
 * Rejects client-supplied shard or user spoofing.
 */
async function requireAuth(req, res, next) {
  let sessionId = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    sessionId = authHeader.substring(7).trim();
  }
  if (!sessionId && req.cookies && req.cookies[COOKIE_NAME]) {
    sessionId = req.cookies[COOKIE_NAME];
  }

  if (!sessionId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required to access saved chat history.',
      requiresAuth: true,
    });
  }

  try {
    const session = await getSession(sessionId);
    if (!session || !session.userId) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired session. Please sign in again.',
        requiresAuth: true,
      });
    }

    if (session.isGuest || session.userId.startsWith('guest_')) {
      return res.status(403).json({
        success: false,
        isGuest: true,
        error: 'Chat history persistence requires a registered BioSphere AI account.',
      });
    }

    const user = await findUserById(session.userId);
    if (!user || user.status !== 'active') {
      return res.status(401).json({
        success: false,
        error: 'Active account not found.',
        requiresAuth: true,
      });
    }

    const storageMode = (cleanEnvValue(process.env.STORAGE_BACKEND) || 'auto').toLowerCase();
    const candidateSeq = Number(user.registrationSequence) || 1;
    const assignedShard = Number(user.shardNumber) || calculateShardNumber(candidateSeq);
    const shardCfg = getShardConfig(assignedShard);
    const useDynamoChat =
      storageMode === 'dynamodb' ||
      (storageMode === 'auto' && !shardCfg.configured && getSafeAwsCredentials().configured);

    if (useDynamoChat) {
      req.auth = {
        userId: user.userId,
        shardNumber: assignedShard,
        shardName: `dynamodb-chat (shard-${assignedShard})`,
        registrationSequence: candidateSeq,
        storageBackend: 'dynamodb',
        user,
      };
      return next();
    }

    // Resolve permanent database strictly via centralized resolver
    // Rejects missing or invalid assignments instead of silently defaulting to 1
    const db = await getChatDatabaseForUser(user, 'middleware_auth');

    req.auth = {
      userId: user.userId,
      shardNumber: db.shardNumber,
      shardName: db.shardName,
      registrationSequence: user.registrationSequence,
      storageBackend: 'turso',
      user,
    };

    next();
  } catch (err) {
    console.error('[BioSphere AI Chat] Authentication middleware error:', err.message);
    res.status(500).json({ success: false, error: err.message || 'Authentication verification error.' });
  }
}

/**
 * GET /api/chat/status
 * Public/diagnostic status of Database 3 (Turso 6-shard cluster)
 */
chatRouter.get('/status', async (req, res) => {
  try {
    const health = await checkAllTursoHealth();
    const aiStatus = scientificAiService.getStatus();
    res.json({
      success: true,
      database: 'Database 3 — Turso (Chat History & Training Data)',
      architecture: 'Distributed 6-Shard Cluster',
      shardFormula: 'shardNumber = ((registrationSequence - 1) % 6) + 1',
      health,
      aiEngine: aiStatus,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/chat/conversations
 * List authenticated user's conversations, newest activity first.
 */
chatRouter.get('/conversations', requireAuth, async (req, res) => {
  const { userId, shardNumber } = req.auth;
  try {
    const conversations = await listConversations(userId, shardNumber);
    res.json({
      success: true,
      conversations,
      shardNumber,
    });
  } catch (err) {
    console.error(`[BioSphere AI Chat] Error listing conversations for ${userId}:`, err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/chat/conversations
 * Create a new conversation
 */
chatRouter.post('/conversations', requireAuth, async (req, res) => {
  const { userId, shardNumber } = req.auth;
  const { conversationId, title, initialMessage, metadata } = req.body || {};

  try {
    const newConv = await createConversation(userId, shardNumber, {
      conversationId,
      title,
      initialMessage,
      metadata,
    });

    res.status(201).json({
      success: true,
      conversation: newConv,
    });
  } catch (err) {
    console.error(`[BioSphere AI Chat] Error creating conversation for ${userId}:`, err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/chat/conversations/:id
 * Retrieve a specific conversation and all its messages. Verifies ownership.
 */
chatRouter.get('/conversations/:id', requireAuth, async (req, res) => {
  const { userId, shardNumber } = req.auth;
  const conversationId = req.params.id;

  try {
    const data = await getConversationWithMessages(conversationId, userId, shardNumber);
    if (!data) {
      return res.status(404).json({
        success: false,
        error: 'Conversation not found or access denied.',
      });
    }

    res.json({
      success: true,
      conversation: data.conversation,
      messages: data.messages,
    });
  } catch (err) {
    console.error(`[BioSphere AI Chat] Error fetching conversation ${conversationId}:`, err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/chat/conversations/:id/messages
 * Append a message to an existing conversation. Verifies ownership.
 */
chatRouter.post('/conversations/:id/messages', requireAuth, async (req, res) => {
  const { userId, shardNumber } = req.auth;
  const conversationId = req.params.id;
  const { messageId, role, content, metadata } = req.body || {};

  if (!role || !content) {
    return res.status(400).json({
      success: false,
      error: 'Message role and content are required.',
    });
  }

  try {
    const saved = await saveMessage(userId, shardNumber, {
      conversationId,
      messageId,
      role,
      content,
      metadata,
    });

    res.status(201).json({
      success: true,
      message: saved,
    });
  } catch (err) {
    console.error(`[BioSphere AI Chat] Error appending message to ${conversationId}:`, err.message);
    res.status(err.message.includes('not found') ? 404 : 500).json({
      success: false,
      error: err.message,
    });
  }
});

/**
 * PATCH /api/chat/conversations/:id
 * Update conversation title
 */
chatRouter.patch('/conversations/:id', requireAuth, async (req, res) => {
  const { userId, shardNumber } = req.auth;
  const conversationId = req.params.id;
  const { title } = req.body || {};

  if (!title || !title.trim()) {
    return res.status(400).json({ success: false, error: 'Title cannot be empty.' });
  }

  try {
    const updated = await updateConversationTitle(conversationId, userId, shardNumber, title);
    res.json({
      success: true,
      conversation: updated,
    });
  } catch (err) {
    res.status(err.message.includes('not found') ? 404 : 500).json({
      success: false,
      error: err.message,
    });
  }
});

/**
 * DELETE /api/chat/conversations/:id
 * Delete a conversation and all its messages. Verifies ownership.
 */
chatRouter.delete('/conversations/:id', requireAuth, async (req, res) => {
  const { userId, shardNumber } = req.auth;
  const conversationId = req.params.id;

  try {
    const result = await deleteConversation(conversationId, userId, shardNumber);
    res.json({
      success: true,
      message: result.message,
      conversationId,
    });
  } catch (err) {
    console.error(`[BioSphere AI Chat] Error deleting conversation ${conversationId}:`, err.message);
    res.status(err.message.includes('not found') ? 404 : 500).json({
      success: false,
      error: err.message,
    });
  }
});

/**
 * POST /api/chat/feedback
 * Record user feedback on an AI response
 */
chatRouter.post('/feedback', requireAuth, async (req, res) => {
  const { userId, shardNumber } = req.auth;
  const { feedbackId, conversationId, messageId, rating, comment } = req.body || {};

  if (!conversationId || !messageId) {
    return res.status(400).json({
      success: false,
      error: 'conversationId and messageId are required for feedback.',
    });
  }

  try {
    const record = await recordFeedback(userId, shardNumber, {
      feedbackId,
      conversationId,
      messageId,
      rating,
      comment,
    });

    res.status(201).json({
      success: true,
      feedback: record,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/chat/usage
 * Record usage events
 */
chatRouter.post('/usage', requireAuth, async (req, res) => {
  const { userId, shardNumber } = req.auth;
  const { eventId, conversationId, eventType, metadata } = req.body || {};

  if (!eventType) {
    return res.status(400).json({
      success: false,
      error: 'eventType is required.',
    });
  }

  try {
    const record = await recordUsageEvent(userId, shardNumber, {
      eventId,
      conversationId,
      eventType,
      metadata,
    });

    res.status(201).json({
      success: true,
      event: record,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});
