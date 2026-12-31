/**
 * BioSphere AI — Database 3: Turso Chat History & Training Data Layer
 * 
 * Manages connections and migrations across six distributed Turso databases:
 * - training-log-1 (Shard 1)
 * - training-log-2 (Shard 2)
 * - training-log-3 (Shard 3)
 * - training-log-4 (Shard 4)
 * - training-log-5 (Shard 5)
 * - training-log-6 (Shard 6)
 * 
 * Permanent Shard Assignment Formula:
 * shardNumber = ((registrationSequence - 1) % 6) + 1
 */

import dns from 'dns';
try { dns.setDefaultResultOrder('ipv4first'); } catch (e) {}
import { createClient } from '@libsql/client';
import dotenv from 'dotenv';
import { cleanEnvValue, isTursoUrlConfigured } from './envConfig.mjs';
dotenv.config();

export const TOTAL_SHARDS = 6;
export const SHARD_NUMBERS = [1, 2, 3, 4, 5, 6];

// Cache for initialized clients
const clientPool = new Map();

/**
 * Calculate the permanent shard number from registration sequence.
 * Formula: ((registrationSequence - 1) % 6) + 1
 * 
 * Examples:
 * - Sequence 1 -> Shard 1
 * - Sequence 2 -> Shard 2
 * - Sequence 3 -> Shard 3
 * - Sequence 4 -> Shard 4
 * - Sequence 5 -> Shard 5
 * - Sequence 6 -> Shard 6
 * - Sequence 7 -> Shard 1
 */
export function calculateShardNumber(registrationSequence) {
  const seq = Number(registrationSequence);
  if (!seq || isNaN(seq) || seq < 1) {
    throw new Error(`Invalid registration sequence: "${registrationSequence}". Expected positive integer >= 1.`);
  }
  return ((Math.floor(seq) - 1) % TOTAL_SHARDS) + 1;
}

/**
 * Get environment variable configuration for a shard.
 */
export function getShardConfig(shardNumber) {
  const num = Number(shardNumber);
  if (!SHARD_NUMBERS.includes(num)) {
    throw new Error(`Invalid shard number: ${shardNumber}. Expected 1 through 6.`);
  }

  const dedicatedUrl = cleanEnvValue(process.env[`TURSO_TRAINING_LOG_${num}_URL`]);
  const dedicatedToken = cleanEnvValue(process.env[`TURSO_TRAINING_LOG_${num}_AUTH_TOKEN`]);
  if (isTursoUrlConfigured(dedicatedUrl, dedicatedToken)) {
    return {
      shardNumber: num,
      shardName: `training-log-${num}`,
      configured: true,
      source: 'dedicated_shard',
      url: dedicatedUrl,
      authToken: dedicatedToken,
    };
  }

  // Allow single-database Turso setup (TURSO_DATABASE_URL + TURSO_AUTH_TOKEN)
  const sharedUrl = cleanEnvValue(process.env.TURSO_DATABASE_URL);
  const sharedToken = cleanEnvValue(process.env.TURSO_AUTH_TOKEN);
  if (isTursoUrlConfigured(sharedUrl, sharedToken)) {
    return {
      shardNumber: num,
      shardName: `training-log-${num}`,
      configured: true,
      source: 'single_turso_db',
      url: sharedUrl,
      authToken: sharedToken,
    };
  }

  // When STORAGE_BACKEND=turso is explicitly enabled and only Shard 1 is configured, share Shard 1 cleanly
  const backendMode = (cleanEnvValue(process.env.STORAGE_BACKEND) || 'auto').toLowerCase();
  if (backendMode === 'turso' && num !== 1) {
    const s1Url = cleanEnvValue(process.env.TURSO_TRAINING_LOG_1_URL);
    const s1Token = cleanEnvValue(process.env.TURSO_TRAINING_LOG_1_AUTH_TOKEN);
    if (isTursoUrlConfigured(s1Url, s1Token)) {
      return {
        shardNumber: num,
        shardName: `training-log-${num}`,
        configured: true,
        source: 'turso_primary_shard',
        url: s1Url,
        authToken: s1Token,
      };
    }
  }

  return {
    shardNumber: num,
    shardName: `training-log-${num}`,
    configured: false,
    source: 'unconfigured',
    url: dedicatedUrl || null,
    authToken: dedicatedToken || null,
  };
}

/**
 * Get or create a Turso client for a specific shard (1 to 6).
 */
export function getTursoClientForShard(shardNumber) {
  const num = Number(shardNumber);
  if (!SHARD_NUMBERS.includes(num)) {
    throw new Error(`Invalid shard number: ${shardNumber}. Expected 1 through 6.`);
  }

  const config = getShardConfig(num);
  if (!config.configured) {
    throw new Error(`Turso credentials for training-log-${num} (Shard ${num}) are missing from server environment.`);
  }

  const poolKey = `${num}:${config.url}`;
  if (clientPool.has(poolKey)) {
    return clientPool.get(poolKey);
  }

  const client = createClient({
    url: config.url,
    authToken: config.authToken || undefined,
  });

  clientPool.set(poolKey, client);
  return client;
}

/**
 * Centralized server-side database resolver: getChatDatabaseForUser
 * 
 * - Accepts a verified user identity or trusted account record (or string userId).
 * - Resolves the permanent assignment to one of the six configured Turso clients.
 * - Rejects missing or invalid assignments instead of silently choosing database 1.
 * - Never returns credentials or database URLs to the frontend.
 * - Never falls back to another database when a connection fails.
 * - Logs safe diagnostic information (shard number, operation type) without exposing credentials or private message content.
 */
export async function getChatDatabaseForUser(userOrIdentity, operationType = 'chat_operation') {
  if (!userOrIdentity) {
    throw new Error('User identity is required to resolve assigned chat database.');
  }

  let user = typeof userOrIdentity === 'object' ? userOrIdentity : null;
  if (!user && typeof userOrIdentity === 'string') {
    const { findUserById } = await import('./authDynamo.mjs');
    user = await findUserById(userOrIdentity);
    if (!user) {
      throw new Error(`User "${userOrIdentity}" not found in authoritative account store.`);
    }
  }

  const userId = user?.userId;
  if (!userId) {
    throw new Error('Invalid user record: missing userId.');
  }

  let shardNumber = Number(user.shardNumber);
  if (!SHARD_NUMBERS.includes(shardNumber)) {
    const seq = Number(user.registrationSequence);
    if (seq && !isNaN(seq) && seq >= 1) {
      shardNumber = calculateShardNumber(seq);
    } else {
      throw new Error(
        `User ${userId} has missing or invalid permanent shard assignment (${user.shardNumber}). Silent fallback to database 1 is rejected.`
      );
    }
  }

  const safeMaskedId = userId.length > 8 ? `${userId.substring(0, 6)}...` : userId;
  console.log(`[BioSphere DB Resolver] op=${operationType} user=${safeMaskedId} db=training-log-${shardNumber} (shard ${shardNumber})`);

  const client = getTursoClientForShard(shardNumber);
  return {
    client,
    shardNumber,
    shardName: `training-log-${shardNumber}`,
  };
}

/**
 * Versioned, idempotent migrations for Database 3 tables and indexes.
 */
const MIGRATIONS = [
  {
    version: '001_initial_schema',
    name: 'Create initial conversations, messages, feedback, and usage_events tables',
    statements: [
      // 1. Conversations table
      `CREATE TABLE IF NOT EXISTS conversations (
        conversation_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        title TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        last_message_preview TEXT,
        is_deleted INTEGER NOT NULL DEFAULT 0
      );`,

      // 2. Indexes for conversations
      `CREATE INDEX IF NOT EXISTS idx_conversations_user_updated 
        ON conversations(user_id, updated_at DESC);`,

      `CREATE INDEX IF NOT EXISTS idx_conversations_user_active 
        ON conversations(user_id, is_deleted, updated_at DESC);`,

      // 3. Messages table
      `CREATE TABLE IF NOT EXISTS messages (
        message_id TEXT PRIMARY KEY,
        conversation_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL,
        metadata TEXT,
        FOREIGN KEY (conversation_id) REFERENCES conversations(conversation_id) ON DELETE CASCADE
      );`,

      // 4. Indexes for messages
      `CREATE INDEX IF NOT EXISTS idx_messages_conv_created 
        ON messages(conversation_id, created_at ASC);`,

      `CREATE INDEX IF NOT EXISTS idx_messages_user 
        ON messages(user_id);`,

      // 5. Feedback table
      `CREATE TABLE IF NOT EXISTS feedback (
        feedback_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        conversation_id TEXT NOT NULL,
        message_id TEXT NOT NULL,
        rating TEXT NOT NULL,
        comment TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY (conversation_id) REFERENCES conversations(conversation_id) ON DELETE CASCADE,
        FOREIGN KEY (message_id) REFERENCES messages(message_id) ON DELETE CASCADE
      );`,

      `CREATE INDEX IF NOT EXISTS idx_feedback_conv 
        ON feedback(conversation_id);`,

      // 6. Usage Events table
      `CREATE TABLE IF NOT EXISTS usage_events (
        event_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        conversation_id TEXT,
        event_type TEXT NOT NULL,
        created_at TEXT NOT NULL,
        metadata TEXT
      );`,

      `CREATE INDEX IF NOT EXISTS idx_usage_user 
        ON usage_events(user_id, created_at DESC);`,

      // 7. Migrations tracking table
      `CREATE TABLE IF NOT EXISTS _migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        version TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        applied_at TEXT NOT NULL
      );`
    ],
  },
];

/**
 * Execute idempotent migrations on a specific shard.
 */
export async function runMigrationsForShard(shardNumber) {
  const client = getTursoClientForShard(shardNumber);
  const results = [];

  // Enable foreign keys
  try {
    await client.execute('PRAGMA foreign_keys = ON;');
  } catch (err) {
    console.warn(`[Turso Shard ${shardNumber}] Note: PRAGMA foreign_keys: ${err.message}`);
  }

  // Ensure migrations table exists first
  await client.execute(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      version TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  // Check applied migrations
  const appliedRes = await client.execute('SELECT version FROM _migrations;');
  const appliedVersions = new Set(appliedRes.rows.map(r => r.version));

  for (const migration of MIGRATIONS) {
    if (appliedVersions.has(migration.version)) {
      results.push({ version: migration.version, status: 'ALREADY_APPLIED' });
      continue;
    }

    for (const statement of migration.statements) {
      await client.execute(statement);
    }

    await client.execute({
      sql: 'INSERT INTO _migrations (version, name, applied_at) VALUES (?, ?, ?);',
      args: [migration.version, migration.name, new Date().toISOString()],
    });

    results.push({ version: migration.version, status: 'APPLIED_SUCCESS' });
  }

  return results;
}

/**
 * Run migrations across all 6 Turso databases.
 */
export async function runAllTursoMigrations() {
  const summary = {};
  for (const s of SHARD_NUMBERS) {
    const config = getShardConfig(s);
    if (!config.configured) {
      summary[`shard_${s}`] = { success: false, skipped: true, error: 'NOT_CONFIGURED' };
      continue;
    }
    try {
      const res = await runMigrationsForShard(s);
      summary[`shard_${s}`] = { success: true, migrations: res };
    } catch (err) {
      summary[`shard_${s}`] = { success: false, error: err.message };
      console.error(`[Turso Shard ${s}] Migration failed:`, err.message);
    }
  }
  return summary;
}

/**
 * Validate and inspect all 6 Turso database connections without exposing secrets.
 */
export async function checkAllTursoHealth() {
  const health = {
    shards: {},
    allConnected: true,
    totalShards: TOTAL_SHARDS,
  };

  for (const s of SHARD_NUMBERS) {
    const config = getShardConfig(s);
    if (!config.configured) {
      health.shards[`shard_${s}`] = {
        shardNumber: s,
        databaseName: `training-log-${s}`,
        connected: false,
        status: 'NOT_CONFIGURED',
        error: 'Turso URL or auth token is missing or contains a placeholder value.',
      };
      health.allConnected = false;
      continue;
    }

    try {
      const client = getTursoClientForShard(s);
      const ping = await client.execute('SELECT 1 as live;');
      const tablesRes = await client.execute("SELECT name FROM sqlite_master WHERE type='table';");
      const tableNames = tablesRes.rows.map(r => r.name).filter(n => !n.startsWith('sqlite_'));

      health.shards[`shard_${s}`] = {
        shardNumber: s,
        databaseName: `training-log-${s}`,
        connected: true,
        endpointHost: config.url ? config.url.replace(/^libsql:\/\//, '').split('/')[0] : null,
        tables: tableNames,
      };
    } catch (err) {
      health.shards[`shard_${s}`] = {
        shardNumber: s,
        databaseName: `training-log-${s}`,
        connected: false,
        error: err.message,
      };
      health.allConnected = false;
    }
  }

  return health;
}
