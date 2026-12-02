/**
 * BioSphere AI — HTTP Endpoint Integration Test
 * Starts the Express server and tests /api/chat/ask and /api/chat/status over live HTTP
 */

import dns from 'dns';
dns.setDefaultResultOrder('ipv4first');

import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
dotenv.config();

import { chatRouter } from '../server/chatRouter.mjs';

const app = express();
app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use('/api/chat', chatRouter);

async function runHttpTest() {
  const server = app.listen(3099, async () => {
    console.log('[Test Server] Listening on http://localhost:3099');
    try {
      // 1. Test status endpoint
      console.log('Testing GET /api/chat/status...');
      const statusRes = await fetch('http://localhost:3099/api/chat/status');
      const statusData = await statusRes.json();
      console.log('Status HTTP Code:', statusRes.status);
      console.log('AI Engine Configured:', statusData.aiEngine?.configured);
      console.log('AI Model:', statusData.aiEngine?.primaryModel);

      // 2. Test ask endpoint with live biology question
      console.log('\nTesting POST /api/chat/ask with "What is the function of the human heart?"...');
      const askRes = await fetch('http://localhost:3099/api/chat/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: 'What is the function of the human heart?',
          learningMode: 'basic',
        }),
      });

      const askData = await askRes.json();
      console.log('Ask HTTP Code:', askRes.status);
      console.log('Ask Success:', askData.success);
      console.log('Model Used:', askData.modelUsed);
      console.log('Visualisation Attached:', askData.visualisationPlan?.topic || 'None');
      console.log('Response Snippet:', askData.text?.substring(0, 150) + '...');

      if (askData.success && askData.text && askData.modelUsed) {
        console.log('\n✔ HTTP INTEGRATION TEST PASSED!');
      } else {
        throw new Error('Ask response did not meet expected criteria.');
      }
    } catch (e) {
      console.error('HTTP Test Error:', e);
      process.exitCode = 1;
    } finally {
      server.close();
    }
  });
}

runHttpTest();
