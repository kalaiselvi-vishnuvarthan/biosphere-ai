import crypto from 'crypto';
import { getShardConfig, getTursoClientForShard, calculateShardNumber } from './tursoClient.mjs';
import { isTursoUrlConfigured } from './envConfig.mjs';

let schemaPromise = null;
let lastSchemaKey = '';
let tursoUnavailableUntil = 0;

function getAuthTursoClient() {
  if (Date.now() < tursoUnavailableUntil) return null;
  const cfg = getShardConfig(1);
  if (!cfg.configured || !isTursoUrlConfigured(cfg.url, cfg.authToken)) {
    return null;
  }
  try {
    return getTursoClientForShard(1);
  } catch {
    return null;
  }
}

function markTursoFailure(err) {
  tursoUnavailableUntil = Date.now() + 60000;
  schemaPromise = null;
  console.warn(`[BioSphere AI TursoAuth] Turso auth fallback unavailable (${err?.message || 'error'}). Falling back cleanly.`);
}

async function ensureAuthSchema(client) {
  const currentKey = getShardConfig(1).url || '';
  if (!schemaPromise || lastSchemaKey !== currentKey) {
    lastSchemaKey = currentKey;
    schemaPromise = (async () => {
      await client.executeMultiple(`
        CREATE TABLE IF NOT EXISTS auth_meta (
          meta_key TEXT PRIMARY KEY,
          int_val INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS auth_users (
          user_id TEXT PRIMARY KEY,
          full_name TEXT NOT NULL,
          email TEXT NOT NULL,
          normalized_email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          is_email_verified INTEGER NOT NULL DEFAULT 1,
          status TEXT NOT NULL DEFAULT 'active',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          streak_days INTEGER NOT NULL DEFAULT 1,
          roles_json TEXT NOT NULL,
          registration_sequence INTEGER NOT NULL DEFAULT 1,
          shard_number INTEGER NOT NULL DEFAULT 1,
          preferences_json TEXT
        );
        CREATE TABLE IF NOT EXISTS auth_identities (
          identity_key TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS auth_verifications (
          identifier TEXT PRIMARY KEY,
          email TEXT NOT NULL,
          type TEXT NOT NULL,
          code_hash TEXT NOT NULL,
          salt TEXT NOT NULL,
          attempts INTEGER NOT NULL DEFAULT 0,
          max_attempts INTEGER NOT NULL DEFAULT 5,
          is_verified INTEGER NOT NULL DEFAULT 0,
          resend_cooldown_until INTEGER NOT NULL,
          expires_at INTEGER NOT NULL,
          pending_data_json TEXT,
          created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS auth_sessions (
          session_id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          is_guest INTEGER NOT NULL DEFAULT 0,
          user_agent TEXT,
          ip TEXT,
          created_at TEXT NOT NULL,
          expires_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS user_profiles (
          user_id TEXT PRIMARY KEY,
          profile_json TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS user_quiz_attempts (
          user_id TEXT NOT NULL,
          attempt_id TEXT NOT NULL,
          attempt_json TEXT NOT NULL,
          submitted_at TEXT NOT NULL,
          PRIMARY KEY (user_id, attempt_id)
        );
        CREATE TABLE IF NOT EXISTS user_progress (
          user_id TEXT NOT NULL,
          progress_key TEXT NOT NULL,
          entity_type TEXT NOT NULL,
          entity_id TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'completed',
          progress_percentage INTEGER NOT NULL DEFAULT 100,
          time_spent_seconds INTEGER NOT NULL DEFAULT 0,
          last_accessed_at TEXT NOT NULL,
          PRIMARY KEY (user_id, progress_key)
        );
        CREATE TABLE IF NOT EXISTS auth_rate_limits (
          rate_key TEXT PRIMARY KEY,
          count INTEGER NOT NULL DEFAULT 0,
          reset_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_auth_sessions_user_id ON auth_sessions(user_id);
        CREATE INDEX IF NOT EXISTS idx_auth_verifications_expires_at ON auth_verifications(expires_at);
        CREATE INDEX IF NOT EXISTS idx_user_quiz_attempts_user_id ON user_quiz_attempts(user_id, submitted_at);
        CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id, last_accessed_at);
      `);
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  await schemaPromise;
}

function mapUserRow(row) {
  if (!row) return null;
  let roles = ['student'];
  let preferences = { theme: 'dark', difficultyLevel: 'foundation', autoRotate3D: false };
  try {
    if (row.roles_json) roles = JSON.parse(row.roles_json);
  } catch {}
  try {
    if (row.preferences_json) preferences = JSON.parse(row.preferences_json);
  } catch {}

  const registrationSequence = Number(row.registration_sequence) || 1;
  const shardNumber = Number(row.shard_number) || calculateShardNumber(registrationSequence);

  return {
    userId: row.user_id,
    fullName: row.full_name,
    email: row.email,
    normalizedEmail: row.normalized_email,
    passwordHash: row.password_hash,
    isEmailVerified: Boolean(row.is_email_verified),
    status: row.status || 'active',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    streakDays: Number(row.streak_days) || 1,
    roles,
    registrationSequence,
    shardNumber,
    preferences,
  };
}

export const tursoAuthStore = {
  isConfigured() {
    return Boolean(getAuthTursoClient());
  },

  async isEmailAvailable(normalizedEmail) {
    const client = getAuthTursoClient();
    if (!client) return null;
    try {
      await ensureAuthSchema(client);
      const res = await client.execute({
        sql: 'SELECT identity_key FROM auth_identities WHERE identity_key = ? LIMIT 1',
        args: [`EMAIL#${normalizedEmail}`],
      });
      return res.rows.length === 0;
    } catch (err) {
      markTursoFailure(err);
      return null;
    }
  },

  async storeVerificationCode(record) {
    const client = getAuthTursoClient();
    if (!client) return false;
    try {
      await ensureAuthSchema(client);
      await client.execute({
        sql: `INSERT OR REPLACE INTO auth_verifications
          (identifier, email, type, code_hash, salt, attempts, max_attempts, is_verified, resend_cooldown_until, expires_at, pending_data_json, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          record.identifier,
          record.email,
          record.type,
          record.codeHash,
          record.salt,
          record.attempts || 0,
          record.maxAttempts || 5,
          record.isVerified ? 1 : 0,
          record.resendCooldownUntil,
          record.expiresAt,
          record.pendingData ? JSON.stringify(record.pendingData) : null,
          record.createdAt,
        ],
      });
      return true;
    } catch (err) {
      markTursoFailure(err);
      return false;
    }
  },

  async getVerificationCode(identifier) {
    const client = getAuthTursoClient();
    if (!client) return undefined;
    try {
      await ensureAuthSchema(client);
      const res = await client.execute({
        sql: 'SELECT * FROM auth_verifications WHERE identifier = ? LIMIT 1',
        args: [identifier],
      });
      if (res.rows.length === 0) return null;
      const r = res.rows[0];
      let pendingData = null;
      try {
        if (r.pending_data_json) pendingData = JSON.parse(r.pending_data_json);
      } catch {}
      return {
        identifier: r.identifier,
        email: r.email,
        type: r.type,
        codeHash: r.code_hash,
        salt: r.salt,
        attempts: Number(r.attempts) || 0,
        maxAttempts: Number(r.max_attempts) || 5,
        isVerified: Boolean(r.is_verified),
        resendCooldownUntil: Number(r.resend_cooldown_until) || 0,
        expiresAt: Number(r.expires_at) || 0,
        pendingData,
        createdAt: Number(r.created_at) || Date.now(),
      };
    } catch (err) {
      markTursoFailure(err);
      return undefined;
    }
  },

  async invalidateVerificationCode(identifier) {
    const client = getAuthTursoClient();
    if (!client) return false;
    try {
      await ensureAuthSchema(client);
      await client.execute({
        sql: 'DELETE FROM auth_verifications WHERE identifier = ?',
        args: [identifier],
      });
      return true;
    } catch (err) {
      markTursoFailure(err);
      return false;
    }
  },

  async incrementVerificationAttempts(identifier) {
    const client = getAuthTursoClient();
    if (!client) return null;
    try {
      await ensureAuthSchema(client);
      await client.execute({
        sql: 'UPDATE auth_verifications SET attempts = attempts + 1 WHERE identifier = ?',
        args: [identifier],
      });
      const res = await client.execute({
        sql: 'SELECT attempts FROM auth_verifications WHERE identifier = ? LIMIT 1',
        args: [identifier],
      });
      return Number(res.rows[0]?.attempts) || 1;
    } catch (err) {
      markTursoFailure(err);
      return null;
    }
  },

  async markVerificationCodeVerified(identifier) {
    const client = getAuthTursoClient();
    if (!client) return null;
    try {
      await ensureAuthSchema(client);
      await client.execute({
        sql: 'UPDATE auth_verifications SET is_verified = 1 WHERE identifier = ?',
        args: [identifier],
      });
      return true;
    } catch (err) {
      markTursoFailure(err);
      return null;
    }
  },

  async createUserWithIdentities(pendingData) {
    const client = getAuthTursoClient();
    if (!client) return null;
    try {
      await ensureAuthSchema(client);
      const normEmail = pendingData.normalizedEmail;
      const existing = await client.execute({
        sql: 'SELECT user_id FROM auth_identities WHERE identity_key = ? LIMIT 1',
        args: [`EMAIL#${normEmail}`],
      });
      if (existing.rows.length > 0) {
        throw new Error('An account with this email address has already been registered. Please log in.');
      }

      await client.execute({
        sql: `INSERT INTO auth_meta (meta_key, int_val) VALUES ('registration_sequence', 1)
              ON CONFLICT(meta_key) DO UPDATE SET int_val = int_val + 1`,
      });
      const seqRes = await client.execute({
        sql: "SELECT int_val FROM auth_meta WHERE meta_key = 'registration_sequence' LIMIT 1",
      });
      const registrationSequence = Number(seqRes.rows[0]?.int_val) || 1;
      const shardNumber = calculateShardNumber(registrationSequence);

      const userId = `usr_${crypto.randomUUID()}`;
      const now = new Date().toISOString();
      const preferences = {
        theme: 'dark',
        difficultyLevel: 'foundation',
        autoRotate3D: false,
      };
      const roles = ['student'];

      await client.batch(
        [
          {
            sql: `INSERT INTO auth_users
              (user_id, full_name, email, normalized_email, password_hash, is_email_verified, status, created_at, updated_at, streak_days, roles_json, registration_sequence, shard_number, preferences_json)
              VALUES (?, ?, ?, ?, ?, 1, 'active', ?, ?, 1, ?, ?, ?, ?)`,
            args: [
              userId,
              pendingData.fullName.trim(),
              pendingData.email.trim(),
              normEmail,
              pendingData.passwordHash,
              now,
              now,
              JSON.stringify(roles),
              registrationSequence,
              shardNumber,
              JSON.stringify(preferences),
            ],
          },
          {
            sql: 'INSERT INTO auth_identities (identity_key, user_id, created_at) VALUES (?, ?, ?)',
            args: [`EMAIL#${normEmail}`, userId, now],
          },
        ],
        'write'
      );

      return {
        userId,
        fullName: pendingData.fullName.trim(),
        email: pendingData.email.trim(),
        normalizedEmail: normEmail,
        passwordHash: pendingData.passwordHash,
        isEmailVerified: true,
        status: 'active',
        createdAt: now,
        updatedAt: now,
        streakDays: 1,
        roles,
        registrationSequence,
        shardNumber,
        preferences,
      };
    } catch (err) {
      if (err?.message?.includes('already been registered')) throw err;
      markTursoFailure(err);
      return null;
    }
  },

  async findUserByIdentifier(normalizedEmail) {
    const client = getAuthTursoClient();
    if (!client) return undefined;
    try {
      await ensureAuthSchema(client);
      const idRes = await client.execute({
        sql: 'SELECT user_id FROM auth_identities WHERE identity_key = ? LIMIT 1',
        args: [`EMAIL#${normalizedEmail}`],
      });
      const userId = idRes.rows[0]?.user_id;
      if (!userId) return null;
      const userRes = await client.execute({
        sql: 'SELECT * FROM auth_users WHERE user_id = ? LIMIT 1',
        args: [userId],
      });
      return mapUserRow(userRes.rows[0]);
    } catch (err) {
      markTursoFailure(err);
      return undefined;
    }
  },

  async findUserById(userId) {
    const client = getAuthTursoClient();
    if (!client) return undefined;
    try {
      await ensureAuthSchema(client);
      const res = await client.execute({
        sql: 'SELECT * FROM auth_users WHERE user_id = ? LIMIT 1',
        args: [userId],
      });
      return mapUserRow(res.rows[0]);
    } catch (err) {
      markTursoFailure(err);
      return undefined;
    }
  },

  async updateUserPassword(userId, newPasswordHash) {
    const client = getAuthTursoClient();
    if (!client) return false;
    try {
      await ensureAuthSchema(client);
      await client.execute({
        sql: 'UPDATE auth_users SET password_hash = ?, updated_at = ? WHERE user_id = ?',
        args: [newPasswordHash, new Date().toISOString(), userId],
      });
      return true;
    } catch (err) {
      markTursoFailure(err);
      return false;
    }
  },

  async createSession(sessionItem) {
    const client = getAuthTursoClient();
    if (!client) return false;
    try {
      await ensureAuthSchema(client);
      await client.execute({
        sql: `INSERT OR REPLACE INTO auth_sessions
          (session_id, user_id, is_guest, user_agent, ip, created_at, expires_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [
          sessionItem.sessionId,
          sessionItem.userId,
          sessionItem.isGuest ? 1 : 0,
          sessionItem.userAgent || '',
          sessionItem.ip || '',
          sessionItem.createdAt,
          sessionItem.expiresAt,
        ],
      });
      return true;
    } catch (err) {
      markTursoFailure(err);
      return false;
    }
  },

  async getSession(sessionId) {
    const client = getAuthTursoClient();
    if (!client) return undefined;
    try {
      await ensureAuthSchema(client);
      const res = await client.execute({
        sql: 'SELECT * FROM auth_sessions WHERE session_id = ? LIMIT 1',
        args: [sessionId],
      });
      if (res.rows.length === 0) return null;
      const r = res.rows[0];
      if (Date.now() > Number(r.expires_at)) {
        await client.execute({ sql: 'DELETE FROM auth_sessions WHERE session_id = ?', args: [sessionId] });
        return null;
      }
      return {
        sessionId: r.session_id,
        userId: r.user_id,
        isGuest: Boolean(r.is_guest),
        userAgent: r.user_agent || '',
        ip: r.ip || '',
        createdAt: r.created_at,
        expiresAt: Number(r.expires_at),
      };
    } catch (err) {
      markTursoFailure(err);
      return undefined;
    }
  },

  async deleteSession(sessionId) {
    const client = getAuthTursoClient();
    if (!client) return false;
    try {
      await ensureAuthSchema(client);
      await client.execute({
        sql: 'DELETE FROM auth_sessions WHERE session_id = ?',
        args: [sessionId],
      });
      return true;
    } catch (err) {
      markTursoFailure(err);
      return false;
    }
  },

  async revokeAllUserSessions(userId) {
    const client = getAuthTursoClient();
    if (!client) return false;
    try {
      await ensureAuthSchema(client);
      await client.execute({
        sql: 'DELETE FROM auth_sessions WHERE user_id = ?',
        args: [userId],
      });
      return true;
    } catch (err) {
      markTursoFailure(err);
      return false;
    }
  },

  async checkHealthReadWrite(probeKey) {
    const client = getAuthTursoClient();
    if (!client) return false;
    try {
      await ensureAuthSchema(client);
      const identifier = `health:${probeKey}`;
      const expiresAt = Date.now() + 30000;
      await client.execute({
        sql: `INSERT OR REPLACE INTO auth_verifications
          (identifier, email, type, code_hash, salt, attempts, max_attempts, is_verified, resend_cooldown_until, expires_at, pending_data_json, created_at)
          VALUES (?, 'health@local', 'health', 'ok', 'salt', 0, 5, 0, ?, ?, NULL, ?)`,
        args: [identifier, expiresAt, expiresAt, Date.now()],
      });
      const res = await client.execute({
        sql: 'SELECT code_hash FROM auth_verifications WHERE identifier = ? LIMIT 1',
        args: [identifier],
      });
      await client.execute({
        sql: 'DELETE FROM auth_verifications WHERE identifier = ?',
        args: [identifier],
      });
      return res.rows[0]?.code_hash === 'ok';
    } catch (err) {
      markTursoFailure(err);
      return false;
    }
  },

  async peekRateLimit(key, maxRequests = 5) {
    const client = getAuthTursoClient();
    if (!client) return null;
    try {
      await ensureAuthSchema(client);
      const now = Date.now();
      const res = await client.execute({
        sql: 'SELECT count, reset_at FROM auth_rate_limits WHERE rate_key = ? LIMIT 1',
        args: [key],
      });
      if (res.rows.length === 0) return { allowed: true, remaining: maxRequests };
      const resetAt = Number(res.rows[0].reset_at) || 0;
      const count = Number(res.rows[0].count) || 0;
      if (now > resetAt) return { allowed: true, remaining: maxRequests };
      if (count >= maxRequests) {
        return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((resetAt - now) / 1000)) };
      }
      return { allowed: true, remaining: maxRequests - count };
    } catch (err) {
      markTursoFailure(err);
      return null;
    }
  },

  async checkRateLimit(key, maxRequests = 5, windowMs = 60000) {
    const client = getAuthTursoClient();
    if (!client) return null;
    try {
      await ensureAuthSchema(client);
      const now = Date.now();
      const res = await client.execute({
        sql: 'SELECT count, reset_at FROM auth_rate_limits WHERE rate_key = ? LIMIT 1',
        args: [key],
      });

      if (res.rows.length === 0 || now > Number(res.rows[0].reset_at || 0)) {
        const nextReset = now + windowMs;
        await client.execute({
          sql: 'INSERT OR REPLACE INTO auth_rate_limits (rate_key, count, reset_at) VALUES (?, 1, ?)',
          args: [key, nextReset],
        });
        return { allowed: true, remaining: maxRequests - 1 };
      }

      const count = Number(res.rows[0].count) || 0;
      const resetAt = Number(res.rows[0].reset_at);
      if (count >= maxRequests) {
        return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((resetAt - now) / 1000)) };
      }

      const nextCount = count + 1;
      await client.execute({
        sql: 'UPDATE auth_rate_limits SET count = ? WHERE rate_key = ?',
        args: [nextCount, key],
      });
      return { allowed: true, remaining: maxRequests - nextCount };
    } catch (err) {
      markTursoFailure(err);
      return null;
    }
  },

  async clearRateLimit(key) {
    const client = getAuthTursoClient();
    if (!client) return false;
    try {
      await ensureAuthSchema(client);
      await client.execute({
        sql: 'DELETE FROM auth_rate_limits WHERE rate_key = ?',
        args: [key],
      });
      return true;
    } catch (err) {
      markTursoFailure(err);
      return false;
    }
  },

  async getUserProgress(userId) {
    const client = getAuthTursoClient();
    if (!client) return undefined;
    try {
      await ensureAuthSchema(client);
      const res = await client.execute({
        sql: 'SELECT * FROM user_progress WHERE user_id = ? ORDER BY last_accessed_at DESC',
        args: [userId],
      });
      return res.rows.map((r) => ({
        userId: r.user_id,
        progressKey: r.progress_key,
        entityType: r.entity_type,
        entityId: r.entity_id,
        status: r.status,
        progressPercentage: Number(r.progress_percentage) || 0,
        timeSpentSeconds: Number(r.time_spent_seconds) || 0,
        lastAccessedAt: r.last_accessed_at,
      }));
    } catch (err) {
      markTursoFailure(err);
      return undefined;
    }
  },

  async saveUserProgress(userId, progress) {
    const client = getAuthTursoClient();
    if (!client) return null;
    try {
      await ensureAuthSchema(client);
      const progressKey = progress.progressKey || `${progress.entityType || 'lesson'}:${progress.entityId}`;
      const lastAccessedAt = new Date().toISOString();
      await client.execute({
        sql: `INSERT OR REPLACE INTO user_progress
          (user_id, progress_key, entity_type, entity_id, status, progress_percentage, time_spent_seconds, last_accessed_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          userId,
          progressKey,
          progress.entityType || 'lesson',
          progress.entityId || progressKey,
          progress.status || 'completed',
          Number(progress.progressPercentage) || 100,
          Number(progress.timeSpentSeconds) || 0,
          lastAccessedAt,
        ],
      });
      return { userId, progressKey, ...progress, lastAccessedAt };
    } catch (err) {
      markTursoFailure(err);
      return null;
    }
  },

  async getUserProfile(userId) {
    const client = getAuthTursoClient();
    if (!client) return undefined;
    try {
      await ensureAuthSchema(client);
      const [res, quizRes] = await Promise.all([
        client.execute({
          sql: 'SELECT profile_json FROM user_profiles WHERE user_id = ? LIMIT 1',
          args: [userId],
        }),
        client.execute({
          sql: 'SELECT attempt_json FROM user_quiz_attempts WHERE user_id = ? ORDER BY submitted_at DESC LIMIT 50',
          args: [userId],
        }),
      ]);
      const quizRows = quizRes.rows.map((r) => JSON.parse(r.attempt_json));
      if (res.rows.length === 0) {
        return quizRows.length > 0 ? { userId, id: userId, quizHistory: quizRows } : null;
      }
      const parsed = JSON.parse(res.rows[0].profile_json);
      if ((!parsed.quizHistory || parsed.quizHistory.length === 0) && quizRows.length > 0) {
        parsed.quizHistory = quizRows;
      }
      return parsed;
    } catch (err) {
      markTursoFailure(err);
      return undefined;
    }
  },

  async saveUserProfile(profile) {
    const client = getAuthTursoClient();
    if (!client) return null;
    try {
      await ensureAuthSchema(client);
      const userId = profile.userId || profile.id;
      const now = new Date().toISOString();
      const item = { ...profile, userId, updatedAt: now };
      await client.execute({
        sql: `INSERT OR REPLACE INTO user_profiles (user_id, profile_json, updated_at)
              VALUES (?, ?, ?)`,
        args: [userId, JSON.stringify(item), item.updatedAt],
      });

      if (Array.isArray(profile.completedLessons)) {
        const statements = profile.completedLessons.map((lessonId) => ({
          sql: `INSERT OR REPLACE INTO user_progress
            (user_id, progress_key, entity_type, entity_id, status, progress_percentage, time_spent_seconds, last_accessed_at)
            VALUES (?, ?, 'lesson', ?, 'completed', 100, 0, ?)`,
          args: [userId, `lesson:${lessonId}`, lessonId, now],
        }));
        if (statements.length > 0) {
          await client.batch(statements, 'write');
        }
      }
      return item;
    } catch (err) {
      markTursoFailure(err);
      return null;
    }
  },

  async recordQuizAttempt(userId, attempt) {
    const client = getAuthTursoClient();
    if (!client) return null;
    try {
      await ensureAuthSchema(client);
      const attemptId = attempt.id || `${Date.now()}`;
      const submittedAt = attempt.date || new Date().toISOString();
      const attemptItem = { userId, attemptId, ...attempt, submittedAt };
      await client.execute({
        sql: `INSERT OR REPLACE INTO user_quiz_attempts (user_id, attempt_id, attempt_json, submitted_at)
              VALUES (?, ?, ?, ?)`,
        args: [userId, attemptId, JSON.stringify(attemptItem), submittedAt],
      });
      return attemptItem;
    } catch (err) {
      markTursoFailure(err);
      return null;
    }
  },

  resetFailureCache() {
    tursoUnavailableUntil = 0;
    schemaPromise = null;
  },
};
