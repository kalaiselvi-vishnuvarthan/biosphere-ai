import { app, ensureBackendInitialized } from './app.mjs';
import { checkAllTursoHealth } from './tursoClient.mjs';

const port = process.env.PORT || 3001;

const server = app.listen(port, async () => {
  console.log(`[BioSphere AI Backend] Server running on http://localhost:${port}`);
  console.log('[BioSphere AI Backend] Database Provider: Turso (libSQL)');

  await ensureBackendInitialized();
  try {
    const health = await checkAllTursoHealth();
    if (health) {
      console.log(
        `[BioSphere AI Backend] Database 3 (Turso 6-Shard): ${health.allConnected ? 'ALL 6 SHARDS CONNECTED' : 'SOME SHARDS DISCONNECTED'}`
      );
      console.log('[BioSphere AI Backend] Shard Formula: shardNumber = ((registrationSequence - 1) % 6) + 1');
    }
  } catch (err) {
    console.warn(`[BioSphere AI Backend] Turso startup health check note: ${err.message}`);
  }
});

server.requestTimeout = 30000;
server.headersTimeout = 35000;
