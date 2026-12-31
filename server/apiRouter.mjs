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
import { tursoAuthStore } from './tursoAuthStore.mjs';
import { cleanEnvValue, getSafeAwsCredentials, isProductionRuntime, isTursoUrlConfigured } from './envConfig.mjs';
import { getSession } from './authDynamo.mjs';
import { extractSessionId } from './authRouter.mjs';

export const apiRouter = express.Router();

async function checkKnowledgeHealth() {
  const shards = await Promise.all(Array.from({ length: 10 }, async (_, i) => {
    const n = i + 1;
    const url = cleanEnvValue(process.env[`K_${n}_DATABASE_URL`]);
    const authToken = cleanEnvValue(process.env[`K_${n}_AUTH_TOKEN`]);
    if (!isTursoUrlConfigured(url, authToken)) {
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
      storageBackend: (cleanEnvValue(process.env.STORAGE_BACKEND) || 'auto').toLowerCase(),
      architecture: {
        database1_DynamoDB: {
          name: 'AWS DynamoDB',
          purpose: 'Application Backend (User Accounts, Permanent Shard Assignment, State, Rate Limiting)',
          region: dynamoStatus.region,
          status: dynamoStatus.connected
            ? 'CONNECTED'
            : dynamoStatus.scpDenial
              ? 'SCP_RESTRICTED'
              : dynamoStatus.errorCode === 'MISSING_CREDENTIALS'
                ? 'NOT_CONFIGURED'
                : dynamoStatus.errorCode === 'UnrecognizedClientException'
                  ? 'INVALID_CREDENTIALS'
                  : 'CONNECTION_FAILED',
          connected: dynamoStatus.connected,
          tables: {
            usersTable: TABLE_USERS,
            progressTable: TABLE_PROGRESS,
            quizTable: TABLE_QUIZ,
          },
          tablesStatus: dynamoStatus.tablesStatus || {},
          details: {
            connected: dynamoStatus.connected,
            errorCode: dynamoStatus.errorCode || null,
            scpDenial: Boolean(dynamoStatus.scpDenial),
          },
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
    if (isProductionRuntime()) {
      return res.status(403).json({ success: false, error: 'Use the administrative database setup script.' });
    }
    const result = await ensureTables();
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

async function verifyOptionalSessionOwnership(req, targetUserId) {
  const sid = extractSessionId(req);
  if (!sid || targetUserId === 'scholar-default') return { allowed: true };
  try {
    const sess = await getSession(sid);
    if (!sess) return { allowed: false, status: 401, error: 'Invalid or expired session.' };
    if (!sess.isGuest && sess.userId !== targetUserId) {
      return { allowed: false, status: 403, error: 'Cannot access another user profile.' };
    }
    return { allowed: true };
  } catch {
    return { allowed: true };
  }
}

function shouldPreferTurso() {
  const mode = (cleanEnvValue(process.env.STORAGE_BACKEND) || 'auto').toLowerCase();
  if (mode === 'turso') return true;
  if (mode === 'dynamodb') return false;
  return !getSafeAwsCredentials().configured && tursoAuthStore.isConfigured();
}

/**
 * Get user profile (DynamoDB primary with automatic Turso fallback)
 */
apiRouter.get('/user/profile/:userId', async (req, res) => {
  const { userId } = req.params;
  const authCheck = await verifyOptionalSessionOwnership(req, userId);
  if (!authCheck.allowed) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }
  try {
    if (!shouldPreferTurso()) {
      try {
        const profile = await getDynamoUserProfile(userId);
        return res.json({ success: true, storage: 'dynamodb', profile });
      } catch (dynamoErr) {
        if (!tursoAuthStore.isConfigured()) throw dynamoErr;
      }
    }
    const tursoProfile = await tursoAuthStore.getUserProfile(userId);
    if (tursoProfile !== undefined) {
      return res.json({ success: true, storage: 'turso', profile: tursoProfile });
    }
    return res.status(503).json({
      success: false,
      error: 'Neither AWS DynamoDB nor Turso is available for user profile storage.',
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      error: err.message,
      errorCode: err.name,
    });
  }
});

/**
 * Save user profile (DynamoDB primary with automatic Turso fallback)
 */
apiRouter.post('/user/profile', async (req, res) => {
  const profile = req.body;
  if (!profile || (!profile.id && !profile.userId)) {
    return res.status(400).json({ success: false, error: 'User ID is required.' });
  }

  const userId = profile.userId || profile.id;
  const authCheck = await verifyOptionalSessionOwnership(req, userId);
  if (!authCheck.allowed) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }
  const itemToSave = {
    ...profile,
    userId,
  };

  try {
    if (!shouldPreferTurso()) {
      try {
        const saved = await saveDynamoUserProfile(itemToSave);
        return res.json({ success: true, storage: 'dynamodb', profile: saved });
      } catch (dynamoErr) {
        if (!tursoAuthStore.isConfigured()) throw dynamoErr;
      }
    }
    const tursoSaved = await tursoAuthStore.saveUserProfile(itemToSave);
    if (tursoSaved) {
      return res.json({ success: true, storage: 'turso', profile: tursoSaved });
    }
    return res.status(503).json({
      success: false,
      error: 'Neither AWS DynamoDB nor Turso is available to save user profile.',
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      error: err.message,
      errorCode: err.name,
    });
  }
});

/**
 * Record quiz attempt (DynamoDB primary with automatic Turso fallback)
 */
apiRouter.post('/user/quiz-attempt', async (req, res) => {
  const { userId, attempt } = req.body;
  if (!userId || !attempt) {
    return res.status(400).json({ success: false, error: 'userId and attempt payload required.' });
  }
  const authCheck = await verifyOptionalSessionOwnership(req, userId);
  if (!authCheck.allowed) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }

  try {
    if (!shouldPreferTurso()) {
      try {
        const recorded = await recordDynamoQuizAttempt(userId, attempt);
        return res.json({ success: true, storage: 'dynamodb', attempt: recorded });
      } catch (dynamoErr) {
        if (!tursoAuthStore.isConfigured()) throw dynamoErr;
      }
    }
    const tursoRecorded = await tursoAuthStore.recordQuizAttempt(userId, attempt);
    if (tursoRecorded) {
      return res.json({ success: true, storage: 'turso', attempt: tursoRecorded });
    }
    return res.status(503).json({
      success: false,
      error: 'Neither AWS DynamoDB nor Turso is available to record quiz attempt.',
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      error: err.message,
      errorCode: err.name,
    });
  }
});
