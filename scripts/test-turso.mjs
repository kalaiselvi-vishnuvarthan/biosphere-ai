import { createClient } from '@libsql/client';
import dotenv from 'dotenv';
dotenv.config();

const shards = [1, 2, 3, 4, 5, 6];

async function testAllShards() {
  console.log('--- Testing Turso Database 3 Connections (6 Shards) ---');
  for (const s of shards) {
    const url = process.env[`TURSO_TRAINING_LOG_${s}_URL`];
    const authToken = process.env[`TURSO_TRAINING_LOG_${s}_AUTH_TOKEN`];

    if (!url || !authToken) {
      console.error(`[Shard ${s}] ❌ Missing URL or authToken in environment`);
      continue;
    }

    try {
      const client = createClient({ url, authToken });
      const pingRes = await client.execute('SELECT 1 as test');
      const tablesRes = await client.execute("SELECT name FROM sqlite_master WHERE type='table'");
      const tableNames = tablesRes.rows.map(r => r.name);
      console.log(`[Shard ${s}] ✅ Connected to ${url.split('@').pop()}`);
      console.log(`           Existing tables: ${tableNames.length > 0 ? tableNames.join(', ') : '(None)'}`);
    } catch (err) {
      console.error(`[Shard ${s}] ❌ Connection failed: ${err.message}`);
    }
  }
}

testAllShards();
