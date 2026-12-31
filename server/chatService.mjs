/**
 * BioSphere AI — Database 3: Chat History & Training Data Service
 * 
 * Provides safe, parameterized database access for:
 * - conversations
 * - messages
 * - feedback
 * - usage_events
 * 
 * Operates exclusively on the authenticated user's permanently assigned Turso shard.
 */

import crypto from 'crypto';
import { getShardConfig, getTursoClientForShard } from './tursoClient.mjs';
import { cleanEnvValue, getSafeAwsCredentials } from './envConfig.mjs';
import {
  listDynamoConversations,
  getDynamoConversationWithMessages,
  createDynamoConversation,
  saveDynamoMessage,
  updateDynamoConversationTitle,
  deleteDynamoConversation,
  recordDynamoFeedback,
  recordDynamoUsageEvent,
} from './chatDynamo.mjs';

export function resolveChatStorageBackend(shardNumber = 1) {
  const mode = (cleanEnvValue(process.env.STORAGE_BACKEND) || 'auto').toLowerCase();
  if (mode === 'dynamodb') return 'dynamodb';
  if (mode === 'turso') return 'turso';
  const cfg = getShardConfig(shardNumber);
  if (cfg.configured) return 'turso';
  if (getSafeAwsCredentials().configured) return 'dynamodb';
  return 'turso';
}

/**
 * Helper to truncate preview text safely
 */
function createPreview(text, maxLength = 80) {
  if (!text || typeof text !== 'string') return '';
  const clean = text.replace(/[\r\n]+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return clean.substring(0, maxLength) + '...';
}

/**
 * List all active conversations for a user, newest activity first.
 */
export async function listConversations(userId, shardNumber) {
  if (!userId) throw new Error('userId is required');
  if (resolveChatStorageBackend(shardNumber) === 'dynamodb') {
    return listDynamoConversations(userId);
  }
  const client = getTursoClientForShard(shardNumber);

  const res = await client.execute({
    sql: `SELECT conversation_id, user_id, title, created_at, updated_at, last_message_preview 
          FROM conversations 
          WHERE user_id = ? AND is_deleted = 0 
          ORDER BY updated_at DESC;`,
    args: [userId],
  });

  return res.rows.map(row => ({
    conversationId: row.conversation_id,
    userId: row.user_id,
    title: row.title,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastMessagePreview: row.last_message_preview,
  }));
}

/**
 * Get a specific conversation and all its messages in chronological order.
 * Strictly verifies ownership against userId.
 */
export async function getConversationWithMessages(conversationId, userId, shardNumber) {
  if (!conversationId || !userId) throw new Error('conversationId and userId are required');
  if (resolveChatStorageBackend(shardNumber) === 'dynamodb') {
    return getDynamoConversationWithMessages(conversationId, userId);
  }
  const client = getTursoClientForShard(shardNumber);

  // 1. Ownership check
  const convRes = await client.execute({
    sql: `SELECT conversation_id, user_id, title, created_at, updated_at, last_message_preview 
          FROM conversations 
          WHERE conversation_id = ? AND user_id = ? AND is_deleted = 0;`,
    args: [conversationId, userId],
  });

  if (convRes.rows.length === 0) {
    return null;
  }

  const conv = convRes.rows[0];

  // 2. Fetch messages in chronological order
  const msgRes = await client.execute({
    sql: `SELECT message_id, conversation_id, user_id, role, content, created_at, metadata 
          FROM messages 
          WHERE conversation_id = ? AND user_id = ? 
          ORDER BY created_at ASC;`,
    args: [conversationId, userId],
  });

  const messages = msgRes.rows.map(row => {
    let parsedMetadata = null;
    if (row.metadata) {
      try {
        parsedMetadata = JSON.parse(row.metadata);
      } catch (e) {
        parsedMetadata = null;
      }
    }

    return {
      messageId: row.message_id,
      conversationId: row.conversation_id,
      userId: row.user_id,
      role: row.role,
      content: row.content,
      createdAt: row.created_at,
      metadata: parsedMetadata,
    };
  });

  return {
    conversation: {
      conversationId: conv.conversation_id,
      userId: conv.user_id,
      title: conv.title,
      createdAt: conv.created_at,
      updatedAt: conv.updated_at,
      lastMessagePreview: conv.last_message_preview,
    },
    messages,
  };
}

/**
 * Create a new conversation record in the user's assigned shard.
 */
export async function createConversation(userId, shardNumber, { conversationId, title, initialMessage, metadata }) {
  if (!userId) throw new Error('userId is required');
  if (resolveChatStorageBackend(shardNumber) === 'dynamodb') {
    return createDynamoConversation(userId, { conversationId, title, initialMessage, metadata });
  }
  const client = getTursoClientForShard(shardNumber);

  const convId = conversationId || `conv_${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  let convTitle = (title && title.trim()) || 'New Conversation';

  let preview = '';
  if (initialMessage && initialMessage.content) {
    preview = createPreview(initialMessage.content);
    if (!title) {
      convTitle = createPreview(initialMessage.content, 45);
    }
  }

  // Insert conversation
  await client.execute({
    sql: `INSERT INTO conversations (conversation_id, user_id, title, created_at, updated_at, last_message_preview, is_deleted) 
          VALUES (?, ?, ?, ?, ?, ?, 0);`,
    args: [convId, userId, convTitle, now, now, preview],
  });

  // Insert initial message if provided
  let createdMessage = null;
  if (initialMessage && initialMessage.content) {
    const msgId = initialMessage.messageId || `msg_${crypto.randomUUID()}`;
    const role = initialMessage.role || 'user';
    const metaStr = metadata ? JSON.stringify(metadata) : (initialMessage.metadata ? JSON.stringify(initialMessage.metadata) : null);

    await client.execute({
      sql: `INSERT INTO messages (message_id, conversation_id, user_id, role, content, created_at, metadata) 
            VALUES (?, ?, ?, ?, ?, ?, ?);`,
      args: [msgId, convId, userId, role, initialMessage.content, now, metaStr],
    });

    createdMessage = {
      messageId: msgId,
      conversationId: convId,
      userId,
      role,
      content: initialMessage.content,
      createdAt: now,
      metadata: metadata || initialMessage.metadata || null,
    };
  }

  return {
    conversationId: convId,
    userId,
    title: convTitle,
    createdAt: now,
    updatedAt: now,
    lastMessagePreview: preview,
    initialMessage: createdMessage,
  };
}

/**
 * Append a message to an existing conversation and update conversation last activity.
 */
export async function saveMessage(userId, shardNumber, { conversationId, messageId, role, content, metadata }) {
  if (!userId || !conversationId) throw new Error('userId and conversationId are required');
  if (!role || !content) throw new Error('role and content are required');
  if (resolveChatStorageBackend(shardNumber) === 'dynamodb') {
    return saveDynamoMessage(userId, { conversationId, messageId, role, content, metadata });
  }

  const client = getTursoClientForShard(shardNumber);

  // 1. Verify ownership of the conversation
  const convRes = await client.execute({
    sql: `SELECT conversation_id, title FROM conversations WHERE conversation_id = ? AND user_id = ? AND is_deleted = 0;`,
    args: [conversationId, userId],
  });

  if (convRes.rows.length === 0) {
    throw new Error('Conversation not found or access denied.');
  }

  const msgId = messageId || `msg_${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const metaStr = metadata ? JSON.stringify(metadata) : null;
  const preview = createPreview(content);

  // 2. Insert message
  await client.execute({
    sql: `INSERT INTO messages (message_id, conversation_id, user_id, role, content, created_at, metadata) 
          VALUES (?, ?, ?, ?, ?, ?, ?);`,
    args: [msgId, conversationId, userId, role, content, now, metaStr],
  });

  // 3. Update conversation last activity and preview
  await client.execute({
    sql: `UPDATE conversations 
          SET updated_at = ?, last_message_preview = ? 
          WHERE conversation_id = ? AND user_id = ?;`,
    args: [now, preview, conversationId, userId],
  });

  return {
    messageId: msgId,
    conversationId,
    userId,
    role,
    content,
    createdAt: now,
    metadata: metadata || null,
  };
}

/**
 * Update conversation title.
 */
export async function updateConversationTitle(conversationId, userId, shardNumber, newTitle) {
  if (!conversationId || !userId) throw new Error('conversationId and userId are required');
  const cleanTitle = (newTitle || '').trim();
  if (!cleanTitle) throw new Error('Title cannot be empty');
  if (resolveChatStorageBackend(shardNumber) === 'dynamodb') {
    return updateDynamoConversationTitle(conversationId, userId, cleanTitle);
  }

  const client = getTursoClientForShard(shardNumber);
  const now = new Date().toISOString();

  const res = await client.execute({
    sql: `UPDATE conversations 
          SET title = ?, updated_at = ? 
          WHERE conversation_id = ? AND user_id = ? AND is_deleted = 0;`,
    args: [cleanTitle, now, conversationId, userId],
  });

  if (res.rowsAffected === 0) {
    throw new Error('Conversation not found or access denied.');
  }

  return {
    conversationId,
    userId,
    title: cleanTitle,
    updatedAt: now,
  };
}

/**
 * Delete a conversation and all its messages safely.
 * Only deletes records belonging to the authenticated userId.
 */
export async function deleteConversation(conversationId, userId, shardNumber) {
  if (!conversationId || !userId) throw new Error('conversationId and userId are required');
  if (resolveChatStorageBackend(shardNumber) === 'dynamodb') {
    return deleteDynamoConversation(conversationId, userId);
  }
  const client = getTursoClientForShard(shardNumber);

  // 1. Verify ownership
  const convRes = await client.execute({
    sql: `SELECT conversation_id FROM conversations WHERE conversation_id = ? AND user_id = ?;`,
    args: [conversationId, userId],
  });

  if (convRes.rows.length === 0) {
    throw new Error('Conversation not found or access denied.');
  }

  // 2. Safely remove associated feedback and messages
  await client.execute({
    sql: `DELETE FROM feedback WHERE conversation_id = ? AND user_id = ?;`,
    args: [conversationId, userId],
  });

  await client.execute({
    sql: `DELETE FROM messages WHERE conversation_id = ? AND user_id = ?;`,
    args: [conversationId, userId],
  });

  // 3. Delete the conversation record
  await client.execute({
    sql: `DELETE FROM conversations WHERE conversation_id = ? AND user_id = ?;`,
    args: [conversationId, userId],
  });

  return {
    success: true,
    conversationId,
    message: 'Conversation and messages deleted successfully.',
  };
}

/**
 * Record optional user feedback on an AI response.
 */
export async function recordFeedback(userId, shardNumber, { feedbackId, conversationId, messageId, rating, comment }) {
  if (!userId || !conversationId || !messageId) {
    throw new Error('userId, conversationId, and messageId are required for feedback');
  }
  if (resolveChatStorageBackend(shardNumber) === 'dynamodb') {
    return recordDynamoFeedback(userId, { conversationId, messageId, rating: String(rating || 'positive'), comment });
  }

  const client = getTursoClientForShard(shardNumber);
  const fbId = feedbackId || `fb_${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const rateVal = String(rating || 'positive');

  await client.execute({
    sql: `INSERT INTO feedback (feedback_id, user_id, conversation_id, message_id, rating, comment, created_at) 
          VALUES (?, ?, ?, ?, ?, ?, ?);`,
    args: [fbId, userId, conversationId, messageId, rateVal, comment || null, now],
  });

  return {
    feedbackId: fbId,
    userId,
    conversationId,
    messageId,
    rating: rateVal,
    comment: comment || null,
    createdAt: now,
  };
}

/**
 * Record usage events for monitoring and future system improvements.
 */
export async function recordUsageEvent(userId, shardNumber, { eventId, conversationId, eventType, metadata }) {
  if (!userId || !eventType) {
    throw new Error('userId and eventType are required for usage events');
  }
  if (resolveChatStorageBackend(shardNumber) === 'dynamodb') {
    return recordDynamoUsageEvent(userId, { conversationId, eventType, metadata });
  }

  const client = getTursoClientForShard(shardNumber);
  const evId = eventId || `ev_${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const metaStr = metadata ? JSON.stringify(metadata) : null;

  await client.execute({
    sql: `INSERT INTO usage_events (event_id, user_id, conversation_id, event_type, created_at, metadata) 
          VALUES (?, ?, ?, ?, ?, ?);`,
    args: [evId, userId, conversationId || null, eventType, now, metaStr],
  });

  return {
    eventId: evId,
    userId,
    conversationId: conversationId || null,
    eventType,
    createdAt: now,
  };
}
