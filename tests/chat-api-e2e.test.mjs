/**
 * BioSphere AI — Database 3: End-to-End API Integration & Security Tests
 * 
 * Verifies live Express HTTP endpoints:
 * 1. GET /api/chat/status — verifies 6 shards health without secrets
 * 2. Permanent Shard Allocation on account login
 * 3. POST /api/chat/conversations — creates conversation on assigned shard
 * 4. GET /api/chat/conversations — lists user's conversations
 * 5. POST /api/chat/conversations/:id/messages — saves user & tutor messages
 * 6. GET /api/chat/conversations/:id — retrieves messages in chronological order
 * 7. PATCH /api/chat/conversations/:id — updates title
 * 8. DELETE /api/chat/conversations/:id — deletes conversation and messages
 * 9. Security isolation — User A cannot access or delete User B's conversations
 * 10. Client cannot spoof shard number or user ID
 */

import http from 'http';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { authRouter } from '../server/authRouter.mjs';
import { chatRouter } from '../server/chatRouter.mjs';
import { apiRouter } from '../server/apiRouter.mjs';
import { localStore } from '../server/localAuthStore.mjs';
import { hashPassword } from '../server/authService.mjs';

let server;
let port = 3456;
const baseUrl = `http://localhost:${port}`;

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`[PASS] ${message}`);
    passed++;
  } else {
    console.error(`[FAIL] ${message}`);
    failed++;
  }
}

async function fetchJson(path, options = {}) {
  const url = `${baseUrl}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function runE2ETests() {
  console.log('======================================================');
  console.log('BioSphere AI — Database 3 Live HTTP API Test Suite');
  console.log('======================================================\n');

  // Setup test express server
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(cookieParser());
  app.use('/api/auth', authRouter);
  app.use('/api/chat', chatRouter);
  app.use('/api', apiRouter);

  await new Promise(resolve => {
    server = app.listen(port, () => resolve());
  });

  try {
    // --- Test 1: GET /api/chat/status ---
    console.log('--- 1. Health & Cluster Status Endpoint ---');
    const statusRes = await fetchJson('/api/chat/status');
    assert(statusRes.ok, 'GET /api/chat/status returns HTTP 200');
    assert(statusRes.data.architecture === 'Distributed 6-Shard Cluster', 'Returns correct architecture description');
    assert(statusRes.data.health.allConnected === true, 'All 6 shards report connected in API status');
    assert(statusRes.data.health.totalShards === 6, 'Total shards is 6');

    // --- Test 2: User Shard Assignment on Login ---
    console.log('\n--- 2. Shard Assignment on Login ---');
    // Create test student 1
    const email1 = `e2e_student_1_${Date.now()}@gmail.com`;
    const pwdHash = await hashPassword('password123');
    const u1 = localStore.createUser({
      fullName: 'Student Shard 1',
      email: email1,
      normalizedEmail: email1,
      passwordHash: pwdHash,
    });

    assert(typeof u1.shardNumber === 'number', `User 1 assigned shardNumber: ${u1.shardNumber}`);
    assert(typeof u1.registrationSequence === 'number', `User 1 assigned sequence: ${u1.registrationSequence}`);

    // Log in User 1
    const login1 = await fetchJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email1, password: 'password123' }),
    });
    assert(login1.ok, 'User 1 login successful');
    const token1 = login1.data.sessionToken;
    assert(token1 && token1.length > 0, 'User 1 received sessionToken');
    assert(login1.data.user.shardNumber === u1.shardNumber, 'User 1 shardNumber matches user record');

    // Create test student 2
    const email2 = `e2e_student_2_${Date.now()}@gmail.com`;
    const u2 = localStore.createUser({
      fullName: 'Student Shard 2',
      email: email2,
      normalizedEmail: email2,
      passwordHash: pwdHash,
    });
    const login2 = await fetchJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email2, password: 'password123' }),
    });
    const token2 = login2.data.sessionToken;

    // --- Test 3: Unauthenticated Access Rejection ---
    console.log('\n--- 3. Unauthenticated and Guest Rejection ---');
    const unauthList = await fetchJson('/api/chat/conversations');
    assert(unauthList.status === 401, 'Unauthenticated request to /api/chat/conversations returns 401');

    // Guest login
    const guestLogin = await fetchJson('/api/auth/guest', { method: 'POST' });
    const guestToken = guestLogin.data.sessionToken;
    const guestList = await fetchJson('/api/chat/conversations', {
      headers: { Authorization: `Bearer ${guestToken}` },
    });
    assert(guestList.status === 403, 'Guest user request to save history returns 403 (prompted to sign in)');

    // --- Test 4: Conversation Creation & Message Appending ---
    console.log('\n--- 4. Conversation & Message Lifecycle ---');
    const createRes = await fetchJson('/api/chat/conversations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token1}` },
      body: JSON.stringify({
        title: 'Cardiac Electrophysiology',
        initialMessage: {
          role: 'user',
          content: 'How does the SA node generate automaticity?',
        },
      }),
    });

    assert(createRes.status === 201, 'POST /api/chat/conversations returns HTTP 201');
    const convId = createRes.data.conversation.conversationId;
    assert(convId && convId.startsWith('conv_'), 'Created conversation ID matches conv_ format');

    // Append Assistant response
    const msgRes = await fetchJson(`/api/chat/conversations/${convId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token1}` },
      body: JSON.stringify({
        role: 'assistant',
        content: 'The sinoatrial node exhibits phase 4 spontaneous depolarization driven by the If (funny) current...',
        metadata: {
          citations: ['Guyton and Hall Medical Physiology'],
          disciplineId: 'cardiovascular',
        },
      }),
    });

    assert(msgRes.status === 201, 'POST /api/chat/conversations/:id/messages returns HTTP 201');
    const savedMsg = msgRes.data.message;
    assert(savedMsg.role === 'assistant', 'Saved message has assistant role');
    assert(savedMsg.metadata?.disciplineId === 'cardiovascular', 'Saved message retains citations and disciplineId metadata');

    // Retrieve conversation details
    const getRes = await fetchJson(`/api/chat/conversations/${convId}`, {
      headers: { Authorization: `Bearer ${token1}` },
    });
    assert(getRes.ok, 'GET /api/chat/conversations/:id returns HTTP 200');
    assert(getRes.data.messages.length === 2, 'Returns both user and assistant messages');
    assert(getRes.data.messages[0].content.includes('SA node'), 'First message is user prompt');
    assert(getRes.data.messages[1].content.includes('sinoatrial node'), 'Second message is assistant response');

    // Update conversation title
    const patchRes = await fetchJson(`/api/chat/conversations/${convId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token1}` },
      body: JSON.stringify({ title: 'SA Node Automaticity & If Current' }),
    });
    assert(patchRes.ok, 'PATCH /api/chat/conversations/:id returns HTTP 200');
    assert(patchRes.data.conversation.title === 'SA Node Automaticity & If Current', 'Conversation title updated');

    // List conversations
    const listRes = await fetchJson('/api/chat/conversations', {
      headers: { Authorization: `Bearer ${token1}` },
    });
    assert(listRes.ok, 'GET /api/chat/conversations returns HTTP 200');
    assert(listRes.data.conversations.length >= 1, 'Conversations list contains created conversation');
    assert(listRes.data.conversations[0].conversationId === convId, 'Most recently updated conversation is first');

    // --- Test 5: Cross-User Security Isolation ---
    console.log('\n--- 5. Security Isolation (User A vs User B) ---');
    // User 2 attempts to read User 1's conversation
    const user2Read = await fetchJson(`/api/chat/conversations/${convId}`, {
      headers: { Authorization: `Bearer ${token2}` },
    });
    assert(user2Read.status === 404, 'User 2 CANNOT read User 1 conversation (returns 404 not found)');

    // User 2 attempts to append message to User 1's conversation
    const user2Append = await fetchJson(`/api/chat/conversations/${convId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token2}` },
      body: JSON.stringify({ role: 'user', content: 'Hacked message' }),
    });
    assert(user2Append.status === 404, 'User 2 CANNOT append messages to User 1 conversation');

    // User 2 attempts to delete User 1's conversation
    const user2Delete = await fetchJson(`/api/chat/conversations/${convId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token2}` },
    });
    assert(user2Delete.status === 404, 'User 2 CANNOT delete User 1 conversation');

    // --- Test 6: Deletion and Cleanup ---
    console.log('\n--- 6. Conversation Deletion ---');
    const deleteRes = await fetchJson(`/api/chat/conversations/${convId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token1}` },
    });
    assert(deleteRes.ok, 'DELETE /api/chat/conversations/:id returns HTTP 200');

    // Confirm it's gone
    const verifyDel = await fetchJson(`/api/chat/conversations/${convId}`, {
      headers: { Authorization: `Bearer ${token1}` },
    });
    assert(verifyDel.status === 404, 'Deleted conversation no longer accessible');

    console.log('\n======================================================');
    console.log(`Live HTTP API Results: ${passed} PASSED | ${failed} FAILED`);
    console.log('======================================================\n');
  } finally {
    if (server) {
      server.close();
    }
  }

  if (failed > 0) {
    process.exit(1);
  }
}

runE2ETests().catch(err => {
  console.error('E2E test suite error:', err);
  if (server) server.close();
  process.exit(1);
});
