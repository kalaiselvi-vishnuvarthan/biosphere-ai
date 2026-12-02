import { app, ensureBackendInitialized } from './app.mjs';

const port = process.env.PORT || 3001;

app.listen(port, async () => {
  console.log(`[BioSphere AI Backend] Server running on http://localhost:${port}`);
  console.log(`[BioSphere AI Backend] AWS Region: ${process.env.AWS_REGION || 'us-east-1'}`);

  const health = await ensureBackendInitialized();
  if (health) {
    console.log(`[BioSphere AI Backend] Database 3 (Turso 6-Shard): ${health.allConnected ? 'ALL 6 SHARDS CONNECTED' : 'SOME SHARDS DISCONNECTED'}`);
    console.log('[BioSphere AI Backend] Shard Formula: shardNumber = ((registrationSequence - 1) % 6) + 1');
  }
});
