/**
 * BioSphere AI — DynamoDB Chat History & Feedback Persistence Layer
 *
 * Provides full parity with Turso Database 3 (conversations, messages, feedback,
 * usage_events) on AWS DynamoDB so chat persistence can run on a single database
 * platform without cross-container state loss.
 */

import crypto from 'crypto';
import {
  PutCommand,
  GetCommand,
  QueryCommand,
  UpdateCommand,
  DeleteCommand,
} from '@aws-sdk/lib-dynamodb';
import { docClient } from './dynamoClient.mjs';

export const TABLE_CHAT_CONVERSATIONS =
  process.env.DYNAMODB_TABLE_CHAT_CONVERSATIONS || 'BioSphere_ChatConversations';
export const TABLE_CHAT_MESSAGES =
  process.env.DYNAMODB_TABLE_CHAT_MESSAGES || 'BioSphere_ChatMessages';
export const TABLE_CHAT_FEEDBACK =
  process.env.DYNAMODB_TABLE_CHAT_FEEDBACK || 'BioSphere_ChatFeedback';
export const TABLE_USAGE_EVENTS =
  process.env.DYNAMODB_TABLE_USAGE_EVENTS || 'BioSphere_UsageEvents';

function createPreview(text, maxLength = 80) {
  if (!text || typeof text !== 'string') return '';
  const clean = text.replace(/[\r\n]+/g, ' ').trim();
  return clean.length <= maxLength ? clean : `${clean.substring(0, maxLength)}...`;
}

export async function listDynamoConversations(userId) {
  if (!userId) throw new Error('userId is required');
  const res = await docClient.send(
    new QueryCommand({
      TableName: TABLE_CHAT_CONVERSATIONS,
      KeyConditionExpression: 'userId = :uid',
      FilterExpression: 'attribute_not_exists(isDeleted) OR isDeleted = :zero',
      ExpressionAttributeValues: {
        ':uid': userId,
        ':zero': 0,
      },
    })
  );

  const items = res.Items || [];
  items.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  return items.map((row) => ({
    conversationId: row.conversationId,
    userId: row.userId,
    title: row.title,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    lastMessagePreview: row.lastMessagePreview || '',
  }));
}

export async function getDynamoConversationWithMessages(conversationId, userId) {
  if (!conversationId || !userId) throw new Error('conversationId and userId are required');

  const convRes = await docClient.send(
    new GetCommand({
      TableName: TABLE_CHAT_CONVERSATIONS,
      Key: { userId, conversationId },
    })
  );

  const conv = convRes.Item;
  if (!conv || conv.isDeleted === 1) return null;

  const msgRes = await docClient.send(
    new QueryCommand({
      TableName: TABLE_CHAT_MESSAGES,
      KeyConditionExpression: 'conversationId = :cid',
      FilterExpression: 'userId = :uid',
      ExpressionAttributeValues: {
        ':cid': conversationId,
        ':uid': userId,
      },
      ScanIndexForward: true,
    })
  );

  const messages = (msgRes.Items || [])
    .sort((a, b) => String(a.sortKey || a.createdAt).localeCompare(String(b.sortKey || b.createdAt)))
    .map((row) => ({
      messageId: row.messageId,
      conversationId: row.conversationId,
      userId: row.userId,
      role: row.role,
      content: row.content,
      createdAt: row.createdAt,
      metadata: row.metadata || null,
    }));

  return {
    conversation: {
      conversationId: conv.conversationId,
      userId: conv.userId,
      title: conv.title,
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt,
      lastMessagePreview: conv.lastMessagePreview || '',
    },
    messages,
  };
}

export async function createDynamoConversation(userId, { conversationId, title, initialMessage, metadata }) {
  if (!userId) throw new Error('userId is required');
  const convId = conversationId || `conv_${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const initialContent = initialMessage?.content || '';
  const convTitle = (title && title.trim()) || createPreview(initialContent, 45) || 'New Biology Chat';
  const lastPreview = initialContent ? createPreview(initialContent, 80) : '';

  const item = {
    userId,
    conversationId: convId,
    title: convTitle,
    createdAt: now,
    updatedAt: now,
    lastMessagePreview: lastPreview,
    isDeleted: 0,
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLE_CHAT_CONVERSATIONS,
      Item: item,
    })
  );

  let savedInitialMsg = null;
  if (initialMessage && initialMessage.content) {
    savedInitialMsg = await saveDynamoMessage(userId, {
      conversationId: convId,
      messageId: initialMessage.messageId,
      role: initialMessage.role || 'user',
      content: initialMessage.content,
      metadata: metadata || initialMessage.metadata,
    });
  }

  return {
    ...item,
    initialMessage: savedInitialMsg,
  };
}

export async function saveDynamoMessage(userId, { conversationId, messageId, role, content, metadata }) {
  if (!conversationId || !userId || !role || !content) {
    throw new Error('conversationId, userId, role, and content are required');
  }

  const convRes = await docClient.send(
    new GetCommand({
      TableName: TABLE_CHAT_CONVERSATIONS,
      Key: { userId, conversationId },
    })
  );
  if (!convRes.Item || convRes.Item.isDeleted === 1) {
    throw new Error('Conversation not found or access denied');
  }

  const msgId = messageId || `msg_${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const sortKey = `${now}#${msgId}`;

  const msgItem = {
    conversationId,
    sortKey,
    messageId: msgId,
    userId,
    role,
    content,
    createdAt: now,
    metadata: metadata || null,
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLE_CHAT_MESSAGES,
      Item: msgItem,
    })
  );

  await docClient.send(
    new UpdateCommand({
      TableName: TABLE_CHAT_CONVERSATIONS,
      Key: { userId, conversationId },
      UpdateExpression: 'SET updatedAt = :u, lastMessagePreview = :p',
      ExpressionAttributeValues: {
        ':u': now,
        ':p': createPreview(content, 80),
      },
    })
  );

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

export async function updateDynamoConversationTitle(conversationId, userId, title) {
  if (!conversationId || !userId || !title) {
    throw new Error('conversationId, userId, and title are required');
  }

  const existing = await docClient.send(
    new GetCommand({
      TableName: TABLE_CHAT_CONVERSATIONS,
      Key: { userId, conversationId },
    })
  );
  if (!existing.Item || existing.Item.isDeleted === 1) {
    throw new Error('Conversation not found or access denied');
  }

  const now = new Date().toISOString();
  await docClient.send(
    new UpdateCommand({
      TableName: TABLE_CHAT_CONVERSATIONS,
      Key: { userId, conversationId },
      UpdateExpression: 'SET title = :t, updatedAt = :u',
      ExpressionAttributeValues: {
        ':t': title.trim(),
        ':u': now,
      },
    })
  );

  return { conversationId, title: title.trim(), updatedAt: now };
}

export async function deleteDynamoConversation(conversationId, userId) {
  if (!conversationId || !userId) throw new Error('conversationId and userId are required');

  const existing = await docClient.send(
    new GetCommand({
      TableName: TABLE_CHAT_CONVERSATIONS,
      Key: { userId, conversationId },
    })
  );
  if (!existing.Item) {
    throw new Error('Conversation not found or access denied');
  }

  const msgRes = await docClient.send(
    new QueryCommand({
      TableName: TABLE_CHAT_MESSAGES,
      KeyConditionExpression: 'conversationId = :cid',
      FilterExpression: 'userId = :uid',
      ExpressionAttributeValues: { ':cid': conversationId, ':uid': userId },
    })
  );

  for (const m of msgRes.Items || []) {
    await docClient.send(
      new DeleteCommand({
        TableName: TABLE_CHAT_MESSAGES,
        Key: { conversationId, sortKey: m.sortKey },
      })
    );
  }

  await docClient.send(
    new DeleteCommand({
      TableName: TABLE_CHAT_CONVERSATIONS,
      Key: { userId, conversationId },
    })
  );

  return { success: true, conversationId };
}

export async function recordDynamoFeedback(userId, { conversationId, messageId, rating, comment }) {
  if (!userId || !conversationId || !messageId || !rating) {
    throw new Error('Missing required feedback fields');
  }
  const feedbackId = `fb_${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();
  await docClient.send(
    new PutCommand({
      TableName: TABLE_CHAT_FEEDBACK,
      Item: { userId, feedbackId, conversationId, messageId, rating, comment: comment || null, createdAt },
    })
  );
  return { feedbackId, rating, createdAt };
}

export async function recordDynamoUsageEvent(userId, { conversationId, eventType, metadata }) {
  if (!userId || !eventType) throw new Error('userId and eventType required');
  const eventId = `evt_${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();
  await docClient.send(
    new PutCommand({
      TableName: TABLE_USAGE_EVENTS,
      Item: { userId, eventId, conversationId: conversationId || null, eventType, createdAt, metadata: metadata || null },
    })
  );
  return { eventId, eventType, createdAt };
}
