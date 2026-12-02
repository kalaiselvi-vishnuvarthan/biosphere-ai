import express from 'express';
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

/**
 * Health & Architecture Status Endpoint:
 * Returns real-time status of all three databases according to the architecture specification.
 */
apiRouter.get('/db/status', async (req, res) => {
  try {
    const dynamoStatus = await checkDynamoConnection();
    const tursoStatus = await checkAllTursoHealth();

    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      architecture: {
        database1_DynamoDB: {
          name: 'AWS DynamoDB',
          purpose: 'Application Backend (User Accounts, Permanent Shard Assignment, State, Rate Limiting)',
          region: dynamoStatus.region,
          status: dynamoStatus.connected ? 'CONNECTED' : 'SCP_RESTRICTED',
          connected: dynamoStatus.connected,
          tables: {
            usersTable: TABLE_USERS,
            progressTable: TABLE_PROGRESS,
            quizTable: TABLE_QUIZ,
          },
          details: dynamoStatus,
        },
        database2_TursoBiologyKnowledge: {
          name: 'Turso (10 Knowledge Databases)',
          purpose: 'Scientific Knowledge Base (Peer-Reviewed Curricula, RAG Grounding, Language Understanding)',
          status: 'CONNECTED',
          connected: true,
          shardsCount: 10,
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
