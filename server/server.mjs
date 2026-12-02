import dns from 'dns';
dns.setDefaultResultOrder('ipv4first');
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { apiRouter } from './apiRouter.mjs';
import { authRouter } from './authRouter.mjs';
import { chatRouter } from './chatRouter.mjs';
import { runAllTursoMigrations, checkAllTursoHealth } from './tursoClient.mjs';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Mount routers
app.use('/api/auth', authRouter);
app.use('/api/chat', chatRouter);
app.use('/api', apiRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'BioSphere AI Backend', timestamp: new Date().toISOString() });
});

app.listen(port, async () => {
  console.log(`[BioSphere AI Backend] Server running on http://localhost:${port}`);
  console.log(`[BioSphere AI Backend] AWS Region: ${process.env.AWS_REGION || 'us-east-1'}`);

  // Startup verification & migrations for Database 3 (Turso 6-Shard Cluster)
  try {
    const migrations = await runAllTursoMigrations();
    const health = await checkAllTursoHealth();
    console.log(`[BioSphere AI Backend] Database 3 (Turso 6-Shard): ${health.allConnected ? 'ALL 6 SHARDS CONNECTED' : 'SOME SHARDS DISCONNECTED'}`);
    console.log(`[BioSphere AI Backend] Shard Formula: shardNumber = ((registrationSequence - 1) % 6) + 1`);
  } catch (err) {
    console.warn(`[BioSphere AI Backend] Turso startup check note: ${err.message}`);
  }
});

