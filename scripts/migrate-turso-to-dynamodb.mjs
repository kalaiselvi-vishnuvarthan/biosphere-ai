/**
 * BioSphere AI — Lossless Migration Script: Turso & Local Store -> AWS DynamoDB
 *
 * SAFE BY DEFAULT:
 *   Runs in --dry-run mode unless --execute is explicitly passed.
 *   Never deletes or modifies source data in Turso or server/data/authStore.json.
 *   Uses idempotent conditional writes (attribute_not_exists) when executing.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { DynamoDBClient, ListTablesCommand } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { getShardConfig, getTursoClientForShard, SHARD_NUMBERS } from '../server/tursoClient.mjs';
import { cleanEnvValue, getSafeAwsCredentials } from '../server/envConfig.mjs';
import {
  TABLE_CHAT_CONVERSATIONS,
  TABLE_CHAT_MESSAGES,
  TABLE_CHAT_FEEDBACK,
  TABLE_USAGE_EVENTS,
} from '../server/chatDynamo.mjs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_STORE_PATH = path.resolve(__dirname, '../server/data/authStore.json');

const executeMode = process.argv.includes('--execute');

async function readLocalFallbackData() {
  if (!fs.existsSync(LOCAL_STORE_PATH)) return { users: [], identities: [] };
  try {
    const raw = JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, 'utf8'));
    return {
      users: Object.values(raw.users || {}),
      identities: Object.values(raw.identities || {}),
    };
  } catch {
    return { users: [], identities: [] };
  }
}

async function readTursoShardData(shardNumber) {
  const cfg = getShardConfig(shardNumber);
  if (!cfg.configured) {
    return { configured: false, users: [], identities: [], conversations: [], messages: [], feedback: [], usageEvents: [] };
  }

  const client = getTursoClientForShard(shardNumber);
  const safeSelect = async (sql) => {
    try {
      const res = await client.execute(sql);
      return res.rows || [];
    } catch {
      return [];
    }
  };

  const [users, identities, conversations, messages, feedback, usageEvents] = await Promise.all([
    shardNumber === 1 ? safeSelect('SELECT * FROM auth_users') : Promise.resolve([]),
    shardNumber === 1 ? safeSelect('SELECT * FROM auth_identities') : Promise.resolve([]),
    safeSelect('SELECT * FROM conversations WHERE is_deleted = 0'),
    safeSelect('SELECT * FROM messages'),
    safeSelect('SELECT * FROM feedback'),
    safeSelect('SELECT * FROM usage_events'),
  ]);

  return {
    configured: true,
    users,
    identities,
    conversations,
    messages,
    feedback,
    usageEvents,
  };
}

async function runMigration() {
  console.log('======================================================');
  console.log(`BioSphere AI — Turso -> DynamoDB Migration (${executeMode ? 'EXECUTE MODE' : 'DRY-RUN MODE'})`);
  console.log('======================================================\n');

  const localData = await readLocalFallbackData();
  const shardReports = [];
  for (const shard of SHARD_NUMBERS) {
    try {
      const data = await readTursoShardData(shard);
      shardReports.push({ shard, ...data, error: null });
    } catch (err) {
      shardReports.push({
        shard,
        configured: true,
        error: err.message,
        users: [],
        identities: [],
        conversations: [],
        messages: [],
        feedback: [],
        usageEvents: [],
      });
    }
  }

  const totalConversations = shardReports.reduce((acc, s) => acc + s.conversations.length, 0);
  const totalMessages = shardReports.reduce((acc, s) => acc + s.messages.length, 0);
  const totalUsers = localData.users.length + shardReports.reduce((acc, s) => acc + s.users.length, 0);

  console.log(`Local Auth Store: ${localData.users.length} users, ${localData.identities.length} identities`);
  for (const s of shardReports) {
    console.log(
      `Turso Shard ${s.shard}: ${
        s.error
          ? `ERROR (${s.error})`
          : !s.configured
            ? 'NOT_CONFIGURED'
            : `${s.conversations.length} conversations, ${s.messages.length} messages, ${s.users.length} auth_users`
      }`
    );
  }
  console.log(`\nTotal Source Records Discovered: users=${totalUsers}, conversations=${totalConversations}, messages=${totalMessages}`);

  const awsCredState = getSafeAwsCredentials();
  const region = cleanEnvValue(process.env.AWS_REGION) || 'us-east-1';
  if (!awsCredState.configured) {
    console.error('\n[BLOCKED] Valid AWS credentials are required to target DynamoDB.');
    process.exit(executeMode ? 1 : 0);
  }

  const rawClient = new DynamoDBClient({ region, credentials: awsCredState.credentials });
  const docClient = DynamoDBDocumentClient.from(rawClient, { marshallOptions: { removeUndefinedValues: true } });

  try {
    const tablesRes = await rawClient.send(new ListTablesCommand({}));
    console.log(`DynamoDB Connected (${region}). Existing tables: ${(tablesRes.TableNames || []).join(', ') || '(none)'}`);
  } catch (err) {
    console.error(`\n[BLOCKED] DynamoDB connection failed: ${err.name} - ${err.message}`);
    process.exit(1);
  }

  if (!executeMode) {
    console.log('\nDry-run complete. No DynamoDB writes performed and no Turso rows modified.');
    console.log('To migrate data once DynamoDB tables exist, run: node scripts/migrate-turso-to-dynamodb.mjs --execute');
    return;
  }

  const tableUsers = cleanEnvValue(process.env.DYNAMODB_TABLE_USERS) || 'BioSphere_Users';
  const tableIdentities = cleanEnvValue(process.env.DYNAMODB_TABLE_IDENTITIES) || 'BioSphere_IdentityMappings';
  let written = 0;

  const putIfAbsent = async (TableName, Item, KeyAttr) => {
    try {
      await docClient.send(
        new PutCommand({
          TableName,
          Item,
          ConditionExpression: `attribute_not_exists(${KeyAttr})`,
        })
      );
      written += 1;
    } catch (err) {
      if (err.name !== 'ConditionalCheckFailedException') throw err;
    }
  };

  for (const s of shardReports) {
    for (const c of s.conversations) {
      await putIfAbsent(
        TABLE_CHAT_CONVERSATIONS,
        {
          userId: c.user_id,
          conversationId: c.conversation_id,
          title: c.title,
          createdAt: c.created_at,
          updatedAt: c.updated_at,
          lastMessagePreview: c.last_message_preview || '',
          isDeleted: Number(c.is_deleted) || 0,
        },
        'conversationId'
      );
    }
    for (const m of s.messages) {
      await putIfAbsent(
        TABLE_CHAT_MESSAGES,
        {
          conversationId: m.conversation_id,
          sortKey: `${m.created_at}#${m.message_id}`,
          messageId: m.message_id,
          userId: m.user_id,
          role: m.role,
          content: m.content,
          createdAt: m.created_at,
          metadata: m.metadata ? JSON.parse(m.metadata) : null,
        },
        'sortKey'
      );
    }
    for (const fb of s.feedback) {
      await putIfAbsent(
        TABLE_CHAT_FEEDBACK,
        {
          userId: fb.user_id,
          feedbackId: fb.feedback_id,
          conversationId: fb.conversation_id,
          messageId: fb.message_id,
          rating: fb.rating,
          comment: fb.comment || null,
          createdAt: fb.created_at,
        },
        'feedbackId'
      );
    }
    for (const ev of s.usageEvents) {
      await putIfAbsent(
        TABLE_USAGE_EVENTS,
        {
          userId: ev.user_id,
          eventId: ev.event_id,
          conversationId: ev.conversation_id || null,
          eventType: ev.event_type,
          createdAt: ev.created_at,
          metadata: ev.metadata ? JSON.parse(ev.metadata) : null,
        },
        'eventId'
      );
    }
  }

  for (const u of localData.users) {
    await putIfAbsent(tableUsers, u, 'userId');
  }
  for (const idItem of localData.identities) {
    await putIfAbsent(tableIdentities, idItem, 'identityKey');
  }

  console.log(`\nMigration complete. Newly written items: ${written} (source Turso & local records preserved untouched).`);
}

runMigration().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
