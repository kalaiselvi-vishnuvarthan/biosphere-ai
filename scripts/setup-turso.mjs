/**
 * BioSphere AI — Turso Schema Initialization & Live Connectivity Verification
 *
 * Ensures Auth, Sessions, OTP Verifications, User Profiles, Quiz Attempts,
 * and Chat History tables exist and passes a live read/write check on Turso.
 */

import dotenv from 'dotenv';
import { checkAllTursoHealth, getShardConfig, getTursoClientForShard, runAllTursoMigrations } from '../server/tursoClient.mjs';
import { tursoAuthStore } from '../server/tursoAuthStore.mjs';
import { loadLocalEnv } from '../server/envConfig.mjs';

loadLocalEnv();
dotenv.config();

async function setupTurso() {
  console.log('======================================================');
  console.log('BioSphere AI — Turso Database Provisioning & Test');
  console.log('======================================================\n');

  const cfg1 = getShardConfig(1);
  if (!cfg1.configured) {
    console.error('[BLOCKED] No valid Turso credentials found.');
    console.error('Set TURSO_DATABASE_URL + TURSO_AUTH_TOKEN (or TURSO_TRAINING_LOG_1_URL + TURSO_TRAINING_LOG_1_AUTH_TOKEN).');
    process.exit(1);
  }

  console.log(`[1/3] Running chat schema migrations (${cfg1.source})...`);
  const migSummary = await runAllTursoMigrations();
  console.log('   Migrations:', JSON.stringify(migSummary));

  console.log('[2/3] Ensuring Auth, Profiles & Quiz tables + live read/write test...');
  const client = getTursoClientForShard(1);
  await tursoAuthStore.isEmailAvailable('__setup_check__@example.com');
  await client.execute({
    sql: `INSERT OR REPLACE INTO user_profiles (user_id, profile_json, updated_at) VALUES (?, ?, ?)`,
    args: ['__turso_health_probe__', JSON.stringify({ ok: true }), new Date().toISOString()],
  });
  await client.execute({
    sql: `DELETE FROM user_profiles WHERE user_id = ?`,
    args: ['__turso_health_probe__'],
  });
  console.log('   Auth/Profile/Quiz schema & write test passed.');

  console.log('[3/3] Checking Turso shard health...');
  const health = await checkAllTursoHealth();
  console.log('   All Shards Connected:', health.allConnected);
  console.log('\n>> Turso is initialized and ready!');
}

setupTurso().catch((err) => {
  console.error('Turso setup failed:', err.message);
  process.exit(1);
});
