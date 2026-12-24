import express from 'express';
import { createClient } from '@libsql/client';
import {
  checkDynamoConnection,
  ensureTables,
  getDynamoUserProfile,
  saveDynamoUserProfile,
  recordDynamoQuizAttempt,
  TABLE_USERS,
  TABLE_PROGRESS,
  TABLE_QUIZ,
} from './dynamoClient.mjs';
import { OracleKnowledgeBaseContract, OracleInteractionLogsContract } from './oraclePlaceholders.mjs';

import { checkAllTursoHealth } from './tursoClient.mjs';

export const apiRouter = express.Router();

async function checkKnowledgeHealth() {
  const shards = await Promise.all(Array.from({ length: 10 }, async (_, i) => {
    const n = i + 1;
    const url = (process.env[`K_${n}_DATABASE_URL`] || '').trim();
    const authToken = (process.env[`K_${n}_AUTH_TOKEN`] || '').trim();
    if (!url || !authToken || url.includes('-example.') || authToken.startsWith('your_')) {
      return { shardNumber: n, connected: false, status: 'NOT_CONFIGURED' };
    }
    let client;
    let timer;
    try {
      client = createClient({ url, authToken });
      await Promise.race([
        client.execute('SELECT 1'),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), 4000); }),
      ]);
      return { shardNumber: n, connected: true, status: 'CONNECTED' };
    } catch {
      return { shardNumber: n, connected: false, status: 'CONNECTION_FAILED' };
    } finally {
      clearTimeout(timer);
      try { client?.close(); } catch { /* diagnostic cleanup */ }
    }
  }));
  return { shards, connectedCount: shards.filter(s => s.connected).length };
}

/**
 * Health & Architecture Status Endpoint:
 * Returns real-time status of all three databases according to the architecture specification.
 */
apiRouter.get('/db/status', async (req, res) => {
  try {
    const dynamoStatus = await checkDynamoConnection();
    const [tursoStatus, knowledge] = await Promise.all([checkAllTursoHealth(), checkKnowledgeHealth()]);

    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      architecture: {
        database1_DynamoDB: {
          name: 'AWS DynamoDB',
          purpose: 'Application Backend (User Accounts, Permanent Shard Assignment, State, Rate Limiting)',
          region: dynamoStatus.region,
          status: dynamoStatus.connected ? 'CONNECTED' : dynamoStatus.scpDenial ? 'SCP_RESTRICTED' : dynamoStatus.errorCode === 'UnrecognizedClientException' ? 'INVALID_CREDENTIALS' : 'CONNECTION_FAILED',
          connected: dynamoStatus.connected,
          tables: {
            usersTable: TABLE_USERS,
            progressTable: TABLE_PROGRESS,
            quizTable: TABLE_QUIZ,
          },
          details: { connected: dynamoStatus.connected, errorCode: dynamoStatus.errorCode, scpDenial: Boolean(dynamoStatus.scpDenial) },
        },
        database2_TursoBiologyKnowledge: {
          name: 'Turso (10 Knowledge Databases)',
          purpose: 'Scientific Knowledge Base (Peer-Reviewed Curricula, RAG Grounding, Language Understanding)',
          status: knowledge.connectedCount === 10 ? 'CONNECTED' : 'PARTIAL_OR_DISCONNECTED',
          connected: knowledge.connectedCount === 10,
          shardsCount: 10,
          connectedCount: knowledge.connectedCount,
          shards: knowledge.shards,
        },
        database3_TursoChatAndTrainingLogs: {
          name: 'Turso (6 Shards: training-log-1 to training-log-6)',
          purpose: 'Chat History & Training Data Layer (Conversations, Messages, Feedback, Usage Events)',
          status: tursoStatus.allConnected ? 'CONNECTED' : 'PARTIAL_OR_DISCONNECTED',
          connected: tursoStatus.allConnected,
          totalShards: tursoStatus.totalShards,
          shardFormula: 'shardNumber = ((registrationSequence - 1) % 6) + 1',
          shards: tursoStatus.shards,
        },
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

/**
 * Provision DynamoDB tables
 */
apiRouter.post('/db/provision-tables', async (req, res) => {
  try {
    if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
      return res.status(403).json({ success: false, error: 'Use the administrative database setup script.' });
    }
    const result = await ensureTables();
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * Get user profile
 */
apiRouter.get('/user/profile/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const profile = await getDynamoUserProfile(userId);
    res.json({ success: true, profile });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
      errorCode: err.name,
    });
  }
});

/**
 * Save user profile
 */
apiRouter.post('/user/profile', async (req, res) => {
  const profile = req.body;
  if (!profile || !profile.id && !profile.userId) {
    return res.status(400).json({ success: false, error: 'User ID is required.' });
  }

  const userId = profile.userId || profile.id;
  const itemToSave = {
    ...profile,
    userId,
  };

  try {
    const saved = await saveDynamoUserProfile(itemToSave);
    res.json({ success: true, profile: saved });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
      errorCode: err.name,
    });
  }
});

/**
 * Record quiz attempt
 */
apiRouter.post('/user/quiz-attempt', async (req, res) => {
  const { userId, attempt } = req.body;
  if (!userId || !attempt) {
    return res.status(400).json({ success: false, error: 'userId and attempt payload required.' });
  }

  try {
    const recorded = await recordDynamoQuizAttempt(userId, attempt);
    res.json({ success: true, attempt: recorded });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
      errorCode: err.name,
    });
  }
});
