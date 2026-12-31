/**
 * BioSphere AI — Chat History Multi-Account Isolation & Persistence Test Suite
 *
 * Covers:
 * 1. Client isolation helpers (account switching, guest/logout transitions, stale 404/403 detection, user-visible save errors)
 * 2. Live HTTP reproduction of Shard 1 & Shard 6 cross-account ownership checks (conversations, messages, rename, delete, feedback)
 * 3. Full new chat -> append -> reload -> rename -> switch-account -> logout -> re-login -> delete lifecycle
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`[PASS] ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`[FAIL] ${name}: ${err?.message || err}`);
    failed += 1;
  }
}

async function run() {
  console.log('==================================================================');
  console.log('BioSphere AI — Chat History Isolation & Persistence Tests');
  console.log('==================================================================\n');

  // Bundle pure TS client isolation helpers for Node execution
  const bundleOut = path.join(ROOT_DIR, 'scratch', 'chat-isolation-test-bundle.mjs');
  fs.mkdirSync(path.dirname(bundleOut), { recursive: true });
  execFileSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    [
      'esbuild',
      'src/utils/chatAccountIsolation.ts',
      '--bundle',
      '--platform=node',
      '--format=esm',
      `--outfile=${bundleOut}`,
    ],
    { cwd: ROOT_DIR, stdio: 'pipe', shell: true }
  );

  const isolation = await import(`file:///${bundleOut.replace(/\\/g, '/')}`);

  await test('getChatAccountKey changes on account switch, guest entry, and logout', () => {
    const keyA = isolation.getChatAccountKey({
      isAuthenticated: true,
      isGuest: false,
      user: { userId: 'usr_A_shard6' },
    });
    const keyB = isolation.getChatAccountKey({
      isAuthenticated: true,
      isGuest: false,
      user: { userId: 'usr_B_shard1' },
    });
    const keyGuest = isolation.getChatAccountKey({
      isAuthenticated: false,
      isGuest: true,
      user: { userId: 'guest_123' },
    });
    const keyAnon = isolation.getChatAccountKey({
      isAuthenticated: false,
      isGuest: false,
      user: null,
    });

    assert.notEqual(keyA, keyB);
    assert.notEqual(keyA, keyGuest);
    assert.notEqual(keyA, keyAnon);
    assert.notEqual(keyB, keyAnon);
  });

  await test('verifyConversationOwner rejects cross-account conversation reuse', () => {
    const convA = { conversationId: 'conv_3e0186', userId: 'usr_7d_shard6', title: 'Kidney Chat', createdAt: '', updatedAt: '' };
    assert.equal(isolation.verifyConversationOwner(convA, 'usr_7d_shard6'), true);
    assert.equal(isolation.verifyConversationOwner(convA, 'usr_71_shard1'), false);
    assert.equal(isolation.verifyConversationOwner(convA, null), false);
  });

  await test('isStaleConversationError detects 404/403 and formats clear user save feedback', () => {
    const staleErr = Object.assign(new Error('Conversation not found or access denied.'), { status: 404 });
    const netErr = Object.assign(new Error('Network timeout'), { status: 503 });

    assert.equal(isolation.isStaleConversationError(staleErr), true);
    assert.equal(isolation.isStaleConversationError(netErr), false);

    assert.match(isolation.formatChatSaveError(staleErr, true), /unavailable for this account/i);
    assert.match(isolation.formatChatSaveError(netErr, false), /Failed to save message/i);
  });

  // Live isolated libSQL HTTP test covering Shard 6 + Shard 1 ownership & full lifecycle
  const tempDbPath = path.join(ROOT_DIR, `chat-iso-${Date.now()}.db`).replace(/\\/g, '/');
  const dbUrl = `file:${tempDbPath}`;

  const childScript = `
    import assert from 'node:assert/strict';
    import { app } from './server/app.mjs';
    import { runAllTursoMigrations, calculateShardNumber } from './server/tursoClient.mjs';
    import { tursoAuthStore } from './server/tursoAuthStore.mjs';
    import { hashPassword, createSession } from './server/authService.mjs';

    await runAllTursoMigrations();
    // Create Account B (seq 1 -> shard 1) and Account A (seq 6 -> shard 6) directly in isolated test DB
    const pwHash = await hashPassword('IsolatePass123');
    let userShard1 = null;
    let userShard6 = null;
    for (let i = 1; i <= 6; i++) {
      const u = await tursoAuthStore.createUserWithIdentities({
        fullName: 'User ' + i,
        email: 'iso_u' + i + '@gmail.com',
        normalizedEmail: 'iso_u' + i + '@gmail.com',
        passwordHash: pwHash,
      });
      if (u.shardNumber === 1) userShard1 = u;
      if (u.shardNumber === 6) userShard6 = u;
    }
    assert.equal(calculateShardNumber(userShard1.registrationSequence), 1);
    assert.equal(calculateShardNumber(userShard6.registrationSequence), 6);

    const sessA = await createSession({ userId: userShard6.userId, isGuest: false });
    const sessB = await createSession({ userId: userShard1.userId, isGuest: false });

    const server = await new Promise((resolve) => {
      const s = app.listen(0, () => resolve(s));
    });
    const { port } = server.address();
    const base = 'http://127.0.0.1:' + port;

    try {
      // 1. Account A (shard 6) creates a new chat & sends message
      const cA = await fetch(base + '/api/chat/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + sessA.sessionId },
        body: JSON.stringify({ title: 'Shard 6 Kidney Thread', initialMessage: { messageId: 'm1', role: 'user', content: 'Explain nephron loop' } }),
      });
      assert.equal(cA.status, 201);
      const convAId = (await cA.json()).conversation.conversationId;

      const mA2 = await fetch(base + '/api/chat/conversations/' + convAId + '/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + sessA.sessionId },
        body: JSON.stringify({ messageId: 'm2', role: 'assistant', content: 'Countercurrent multiplier answer.' }),
      });
      assert.equal(mA2.status, 201);

      // 2. Refresh/resume verifies messages + ownership
      const getA = await fetch(base + '/api/chat/conversations/' + convAId, {
        headers: { Authorization: 'Bearer ' + sessA.sessionId },
      });
      assert.equal(getA.status, 200);
      const getAJson = await getA.json();
      assert.equal(getAJson.messages.length, 2);
      assert.equal(getAJson.conversation.userId, userShard6.userId);

      // 3. Rename Account A conversation
      const renA = await fetch(base + '/api/chat/conversations/' + convAId, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + sessA.sessionId },
        body: JSON.stringify({ title: 'Renamed Kidney Thread' }),
      });
      assert.equal(renA.status, 200);
      assert.equal((await renA.json()).conversation.title, 'Renamed Kidney Thread');

      // 4. Switch to Account B (shard 1): cross-account access MUST be rejected (404)
      const swB = await fetch(base + '/api/auth/switch-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionToken: sessB.sessionId, email: userShard1.email }),
      });
      assert.equal(swB.status, 200);
      const tokenB = (await swB.json()).sessionToken;

      const crossAppend = await fetch(base + '/api/chat/conversations/' + convAId + '/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tokenB },
        body: JSON.stringify({ messageId: 'm_hijack', role: 'user', content: 'Should fail' }),
      });
      assert.equal(crossAppend.status, 404);
      const crossJson = await crossAppend.json();
      assert.match(crossJson.error, /not found or access denied/i);

      const crossGet = await fetch(base + '/api/chat/conversations/' + convAId, {
        headers: { Authorization: 'Bearer ' + tokenB },
      });
      assert.equal(crossGet.status, 404);

      const crossPatch = await fetch(base + '/api/chat/conversations/' + convAId, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tokenB },
        body: JSON.stringify({ title: 'Hijacked Title' }),
      });
      assert.equal(crossPatch.status, 404);

      const crossDel = await fetch(base + '/api/chat/conversations/' + convAId, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + tokenB },
      });
      assert.equal(crossDel.status, 404);

      const crossFb = await fetch(base + '/api/chat/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tokenB },
        body: JSON.stringify({ conversationId: convAId, messageId: 'm2', rating: 'positive' }),
      });
      assert.equal(crossFb.status, 404);

      // 5. Account B starts its own new chat cleanly
      const listB0 = await (await fetch(base + '/api/chat/conversations', { headers: { Authorization: 'Bearer ' + tokenB } })).json();
      assert.equal(listB0.conversations.length, 0);

      const cB = await fetch(base + '/api/chat/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tokenB },
        body: JSON.stringify({ title: 'Shard 1 Heart Thread', initialMessage: { role: 'user', content: 'Explain cardiac cycle' } }),
      });
      assert.equal(cB.status, 201);
      const convBId = (await cB.json()).conversation.conversationId;
      assert.notEqual(convBId, convAId);

      // 6. Logout B -> 401 -> Re-login A -> delete A's chat -> 404 after delete
      const loB = await fetch(base + '/api/auth/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + tokenB } });
      assert.equal(loB.status, 200);
      const listAfterLo = await fetch(base + '/api/chat/conversations', { headers: { Authorization: 'Bearer ' + tokenB } });
      assert.equal(listAfterLo.status, 401);

      const loginA = await fetch(base + '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userShard6.email, password: 'IsolatePass123' }),
      });
      assert.equal(loginA.status, 200);
      const tokenA2 = (await loginA.json()).sessionToken;

      const listA = await (await fetch(base + '/api/chat/conversations', { headers: { Authorization: 'Bearer ' + tokenA2 } })).json();
      assert.equal(listA.conversations.length, 1);
      assert.equal(listA.conversations[0].conversationId, convAId);

      const delA = await fetch(base + '/api/chat/conversations/' + convAId, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + tokenA2 },
      });
      assert.equal(delA.status, 200);

      const afterDelA = await fetch(base + '/api/chat/conversations/' + convAId, {
        headers: { Authorization: 'Bearer ' + tokenA2 },
      });
      assert.equal(afterDelA.status, 404);

      console.log('MULTI_ACCOUNT_CHAT_E2E_OK');
    } finally {
      server.close();
    }
  `;

  await test('Multi-account HTTP E2E (shards 6 & 1): new chat, append, rename, switch rejection, logout/login, delete', () => {
    try {
      const out = execFileSync(process.execPath, ['--input-type=module', '-e', childScript], {
        cwd: ROOT_DIR,
        env: {
          ...process.env,
          STORAGE_BACKEND: 'turso',
          TURSO_DATABASE_URL: dbUrl,
          TURSO_AUTH_TOKEN: 'local_libsql_test_token',
          GMAIL_USER: '',
          GMAIL_APP_PASSWORD: '',
        },
        encoding: 'utf8',
      });
      assert.match(out, /MULTI_ACCOUNT_CHAT_E2E_OK/);
    } finally {
      for (const suffix of ['', '-wal', '-shm']) {
        if (fs.existsSync(tempDbPath + suffix)) fs.unlinkSync(tempDbPath + suffix);
      }
      if (fs.existsSync(bundleOut)) fs.unlinkSync(bundleOut);
    }
  });

  console.log('\n==================================================================');
  console.log(`Chat Isolation Suite Results: ${passed} PASSED | ${failed} FAILED`);
  console.log('==================================================================\n');
  if (failed > 0) process.exit(1);
}

run();
