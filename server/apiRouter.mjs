import express from 'express';
import { createClient } from '@libsql/client';
import { checkAllTursoHealth } from './tursoClient.mjs';
import { tursoAuthStore } from './tursoAuthStore.mjs';
import { cleanEnvValue, isTursoUrlConfigured } from './envConfig.mjs';
import { getSession, checkTursoAuthHealth } from './authService.mjs';
import { extractSessionId } from './authRouter.mjs';

export const apiRouter = express.Router();

async function checkKnowledgeHealth() {
  const shards = await Promise.all(
    Array.from({ length: 10 }, async (_, i) => {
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
          new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error('timeout')), 4000);
          }),
        ]);
        return { shardNumber: n, connected: true, status: 'CONNECTED' };
      } catch {
        return { shardNumber: n, connected: false, status: 'CONNECTION_FAILED' };
      } finally {
        clearTimeout(timer);
        try {
          client?.close();
        } catch {
          /* diagnostic cleanup */
        }
      }
    })
  );
  return { shards, connectedCount: shards.filter((s) => s.connected).length };
}

/**
 * Health & Architecture Status Endpoint:
 * Returns live diagnostics for Turso (sole persistent database provider).
 */
apiRouter.get('/db/status', async (_req, res) => {
  try {
    const [tursoAuthHealth, tursoStatus, knowledge] = await Promise.all([
      checkTursoAuthHealth(),
      checkAllTursoHealth(),
      checkKnowledgeHealth(),
    ]);

    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      storageBackend: 'turso',
      architecture: {
        database1_TursoAuthAndApp: {
          name: 'Turso (Primary Application Store)',
          purpose: 'User Accounts, Permanent Shard Assignment, Sessions, OTP Verifications, Rate Limits, Profiles, Progress & Quiz Attempts',
          status: tursoAuthHealth.connected ? 'CONNECTED' : 'DISCONNECTED',
          connected: tursoAuthHealth.connected,
          tables: tursoAuthHealth.tables,
          readWriteTest: tursoAuthHealth.readWriteTest,
          error: tursoAuthHealth.error || null,
        },
        database2_TursoBiologyKnowledge: {
          name: 'Turso (10 Knowledge Databases)',
          purpose: 'Scientific Knowledge Base (Peer-Reviewed Curricula & Curriculum Extensions)',
          status: knowledge.connectedCount === 10 ? 'CONNECTED' : 'OPTIONAL_NOT_CONFIGURED',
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

/**
 * Get user profile (Turso)
 */
apiRouter.get('/user/profile/:userId', async (req, res) => {
  const { userId } = req.params;
  const authCheck = await verifyOptionalSessionOwnership(req, userId);
  if (!authCheck.allowed) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }
  try {
    const tursoProfile = await tursoAuthStore.getUserProfile(userId);
    if (tursoProfile !== undefined) {
      return res.json({ success: true, storage: 'turso', profile: tursoProfile });
    }
    return res.status(503).json({
      success: false,
      error: 'Turso database is unavailable for user profile storage.',
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      error: err.message,
    });
  }
});

/**
 * Save user profile (Turso)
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
  const itemToSave = { ...profile, userId };

  try {
    const tursoSaved = await tursoAuthStore.saveUserProfile(itemToSave);
    if (tursoSaved) {
      return res.json({ success: true, storage: 'turso', profile: tursoSaved });
    }
    return res.status(503).json({
      success: false,
      error: 'Turso database is unavailable to save user profile.',
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      error: err.message,
    });
  }
});

/**
 * Record quiz attempt (Turso)
 */
apiRouter.post('/user/quiz-attempt', async (req, res) => {
  const { userId, attempt } = req.body || {};
  if (!userId || !attempt) {
    return res.status(400).json({ success: false, error: 'userId and attempt payload required.' });
  }
  const authCheck = await verifyOptionalSessionOwnership(req, userId);
  if (!authCheck.allowed) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }

  try {
    const tursoRecorded = await tursoAuthStore.recordQuizAttempt(userId, attempt);
    if (tursoRecorded) {
      return res.json({ success: true, storage: 'turso', attempt: tursoRecorded });
    }
    return res.status(503).json({
      success: false,
      error: 'Turso database is unavailable to record quiz attempt.',
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      error: err.message,
    });
  }
});

/**
 * Get user lesson/module progress records (Turso)
 */
apiRouter.get('/user/progress/:userId', async (req, res) => {
  const { userId } = req.params;
  const authCheck = await verifyOptionalSessionOwnership(req, userId);
  if (!authCheck.allowed) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }
  try {
    const progress = await tursoAuthStore.getUserProgress(userId);
    if (progress !== undefined) {
      return res.json({ success: true, storage: 'turso', progress });
    }
    return res.status(503).json({ success: false, error: 'Turso database is unavailable.' });
  } catch (err) {
    res.status(503).json({ success: false, error: err.message });
  }
});

/**
 * Save user lesson/module progress record (Turso)
 */
apiRouter.post('/user/progress', async (req, res) => {
  const { userId, progress } = req.body || {};
  if (!userId || !progress || !progress.entityId) {
    return res.status(400).json({ success: false, error: 'userId and progress.entityId are required.' });
  }
  const authCheck = await verifyOptionalSessionOwnership(req, userId);
  if (!authCheck.allowed) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }
  try {
    const saved = await tursoAuthStore.saveUserProgress(userId, progress);
    if (saved) {
      return res.json({ success: true, storage: 'turso', progress: saved });
    }
    return res.status(503).json({ success: false, error: 'Turso database is unavailable.' });
  } catch (err) {
    res.status(503).json({ success: false, error: err.message });
  }
});
