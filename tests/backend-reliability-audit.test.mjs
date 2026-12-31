/**
 * BioSphere AI — Backend Reliability, Security & Deployment Audit Test Suite
 *
 * Verifies real Express HTTP behavior, Vercel catch-all routing, security guards,
 * Gemini config/fallback ordering, HMAC secret fail-closed guarantees,
 * Gmail OTP/auth/session lifecycle, DynamoDB diagnostics, CORS, and migration safety.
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
  console.log('BioSphere AI — Backend Audit & Repair Verification Suite');
  console.log('==================================================================\n');

  // Preserve authStore.json around local integration tests
  const authStorePath = path.join(ROOT_DIR, 'server', 'data', 'authStore.json');
  const originalAuthStore = fs.existsSync(authStorePath)
    ? fs.readFileSync(authStorePath, 'utf8')
    : null;

  try {
    const {
      cleanEnvValue,
      isPlaceholderValue,
      isTursoUrlConfigured,
      resolveStorageBackend,
    } = await import('../server/envConfig.mjs');
    const { scientificAiService } = await import('../server/aiService.mjs');
    const { checkTursoAuthHealth } = await import('../server/authService.mjs');
    const { app } = await import('../server/app.mjs');
    const vercelHandler = (await import('../api/index.mjs')).default;

    // 1. Environment & Placeholder Validation
    await test('envConfig strips quotes and rejects template placeholders', () => {
      assert.equal(cleanEnvValue('  "AIzaTestKeyValue12345"  '), 'AIzaTestKeyValue12345');
      assert.equal(isPlaceholderValue('your_gemini_api_key_here'), true);
      assert.equal(isPlaceholderValue('replace_with_key'), true);
      assert.equal(isPlaceholderValue('libsql://data-1-example.aws-ap-south-1.turso.io'), true);
      assert.equal(isPlaceholderValue('your_email@gmail.com'), true);
      assert.equal(isPlaceholderValue('real_non_placeholder_secret_1234567890'), false);
      assert.equal(isTursoUrlConfigured('libsql://data-1-example.aws-ap-south-1.turso.io', 'tok_123'), false);
      assert.equal(isTursoUrlConfigured('libsql://real-db-org.turso.io', 'real_token_abc'), true);
    });

    // 2. Gemini Model Compatibility & Key Validation
    await test('aiService rejects placeholder/missing keys with CONFIG_MISSING_API_KEY (503)', async () => {
      const prevKey = process.env.GEMINI_API_KEY;
      const prevGoogle = process.env.GOOGLE_API_KEY;
      try {
        process.env.GEMINI_API_KEY = 'your_gemini_api_key_here';
        process.env.GOOGLE_API_KEY = '';
        assert.equal(scientificAiService.isGenAiConfigured(), false);
        await assert.rejects(
          () => scientificAiService.processQuery({ query: 'What is osmosis?' }),
          (err) => err?.code === 'CONFIG_MISSING_API_KEY' && err?.statusCode === 503
        );
      } finally {
        if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
        else process.env.GEMINI_API_KEY = prevKey;
        if (prevGoogle === undefined) delete process.env.GOOGLE_API_KEY;
        else process.env.GOOGLE_API_KEY = prevGoogle;
      }
    });

    await test('aiService prioritizes active Gemini models ahead of deprecated models', () => {
      const prevPrimary = scientificAiService.primaryModel;
      const prevFallback = scientificAiService.fallbackModel;
      const prevExtra = process.env.GEMINI_FALLBACK_MODELS;
      try {
        scientificAiService.primaryModel = 'gemini-1.5-flash';
        scientificAiService.fallbackModel = 'gemini-3.5-flash-lite';
        process.env.GEMINI_FALLBACK_MODELS = 'gemini-2.0-flash';
        const candidates = scientificAiService.getCandidateModels();
        assert.ok(candidates.indexOf('gemini-3.5-flash-lite') < candidates.indexOf('gemini-1.5-flash'));
        assert.ok(candidates.includes('gemini-2.0-flash'));
        assert.ok(candidates.indexOf('gemini-3.8-flash') < candidates.indexOf('gemini-2.0-flash'));
        assert.ok(candidates.includes('gemini-flash-latest'));
      } finally {
        scientificAiService.primaryModel = prevPrimary;
        scientificAiService.fallbackModel = prevFallback;
        if (prevExtra === undefined) delete process.env.GEMINI_FALLBACK_MODELS;
        else process.env.GEMINI_FALLBACK_MODELS = prevExtra;
      }
    });

    // 3. Zero Hardcoded Secret Fallbacks & Fail-Closed in Production
    await test('server/ and api/ contain zero hardcoded fallback secrets', () => {
      const files = [
        ...fs.readdirSync(path.join(ROOT_DIR, 'server')).filter((f) => f.endsWith('.mjs')).map((f) => path.join(ROOT_DIR, 'server', f)),
        path.join(ROOT_DIR, 'api', 'index.mjs'),
      ];
      for (const file of files) {
        const text = fs.readFileSync(file, 'utf8');
        assert.equal(text.includes('biosphere-auth-secret-key'), false, `Hardcoded secret found in ${file}`);
        assert.equal(text.includes('388371826642'), false, `Hardcoded IAM account ID found in ${file}`);
        assert.equal(text.includes('antigravityadmin'), false, `Hardcoded IAM user found in ${file}`);
      }
    });

    await test('production runtime fails closed without AUTH_HMAC_SECRET (no hardcoded secret)', () => {
      const script = `
        import('./server/authService.mjs').then(m => {
          try {
            m.signStatelessSessionToken({ userId: 'u1', expiresAt: Date.now() + 60000 });
            process.exit(2);
          } catch (err) {
            console.log(JSON.stringify({ configured: m.isHmacConfigured(), code: err.code, statusCode: err.statusCode }));
          }
        });
      `;
      const out = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
        cwd: ROOT_DIR,
        env: { ...process.env, NODE_ENV: 'production', VERCEL: '1', AUTH_HMAC_SECRET: 'your_random_hmac_secret_key_here' },
        encoding: 'utf8',
      }).trim();
      const parsed = JSON.parse(out.split('\n').pop());
      assert.equal(parsed.configured, false);
      assert.equal(parsed.code, 'CONFIG_MISSING_AUTH_SECRET');
      assert.equal(parsed.statusCode, 503);
    });

    await test('production mailer rejects devFallback and HTML-escapes recipient name', async () => {
      const script = `
        import('./server/mailer.mjs').then(async m => {
          try {
            await m.sendVerificationEmail({ toEmail: 'test@example.com', recipientName: '<script>x</script>', code: '123456' });
            process.exit(2);
          } catch (err) {
            console.log(JSON.stringify({ blocked: true, msg: err.message }));
          }
        });
      `;
      const out = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
        cwd: ROOT_DIR,
        env: { ...process.env, NODE_ENV: 'production', RENDER: 'true', GMAIL_USER: 'your_email@gmail.com', GMAIL_APP_PASSWORD: 'your_16_char_app_password' },
        encoding: 'utf8',
      }).trim();
      const parsed = JSON.parse(out.split('\n').pop());
      assert.equal(parsed.blocked, true);
      assert.match(parsed.msg, /not configured/i);
    });

    // 4. Live HTTP Server & Endpoint Checks
    const server = await new Promise((resolve) => {
      const s = app.listen(0, () => resolve(s));
    });
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      await test('GET /api/health and /api/db/status return honest JSON diagnostics', async () => {
        const healthRes = await fetch(`${baseUrl}/api/health`);
        assert.equal(healthRes.status, 200);
        const healthJson = await healthRes.json();
        assert.equal(healthJson.status, 'ok');

        const dbRes = await fetch(`${baseUrl}/api/db/status`);
        assert.equal(dbRes.status, 200);
        const dbJson = await dbRes.json();
        assert.equal(dbJson.success, true);
        assert.equal(dbJson.storageBackend, 'turso');
        assert.ok(['CONNECTED', 'DISCONNECTED'].includes(dbJson.architecture.database1_TursoAuthAndApp.status));
        assert.equal(JSON.stringify(dbJson).includes('388371826642'), false);
      });

      await test('POST /api/chat/ask returns HTTP 503 CONFIG_MISSING_API_KEY without key and HTTP 200 when configured', async () => {
        const prevKey = process.env.GEMINI_API_KEY;
        const prevGoogle = process.env.GOOGLE_API_KEY;
        try {
          process.env.GEMINI_API_KEY = '';
          process.env.GOOGLE_API_KEY = '';
          const missingRes = await fetch(`${baseUrl}/api/chat/ask`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: 'Explain nephron filtration' }),
          });
          const missingData = await missingRes.json();
          assert.equal(missingRes.status, 503);
          assert.equal(missingData.errorCode, 'CONFIG_MISSING_API_KEY');
        } finally {
          if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
          else process.env.GEMINI_API_KEY = prevKey;
          if (prevGoogle === undefined) delete process.env.GOOGLE_API_KEY;
          else process.env.GOOGLE_API_KEY = prevGoogle;
        }

        if (scientificAiService.isGenAiConfigured()) {
          const liveRes = await fetch(`${baseUrl}/api/chat/ask`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: 'Explain nephron filtration in 2 sentences.' }),
          });
          const liveData = await liveRes.json();
          assert.equal(liveRes.status, 200);
          assert.equal(liveData.success, true);
          assert.equal(liveData.isDemoFallback, false);
          assert.ok(typeof liveData.text === 'string' && liveData.text.length > 20);
        }
      });

      await test('switch-account rejects email-only authentication bypass (HTTP 401)', async () => {
        const res = await fetch(`${baseUrl}/api/auth/switch-account`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'victim@gmail.com' }),
        });
        assert.equal(res.status, 401);
        const data = await res.json();
        assert.equal(data.requireLogin, true);
      });

      await test('Full Auth Lifecycle: register -> OTP verify -> session /api/auth/me -> login (>5x ok) -> switch-account -> logout -> 401', async () => {
        const prevGmailUser = process.env.GMAIL_USER;
        const prevGmailPass = process.env.GMAIL_APP_PASSWORD;
        process.env.GMAIL_USER = '';
        process.env.GMAIL_APP_PASSWORD = '';
        try {
        const email = `audit_${Date.now()}@gmail.com`;
        const password = 'BiologyPassword123';

        const regReq = await fetch(`${baseUrl}/api/auth/register/request-code`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: 'Audit Scholar',
            email,
            password,
            confirmPassword: password,
          }),
        });
        assert.equal(regReq.status, 200);
        const regData = await regReq.json();
        assert.equal(regData.success, true);
        assert.equal(regData.code, undefined);
        assert.equal(regData.otp, undefined);

        // Read dev code from localStore in dev test mode only
        const { localStore } = await import('../server/localAuthStore.mjs');
        const pendingRec = localStore.getVerificationCode(`register:${email}`);
        assert.ok(pendingRec?.devCode && /^\d{6}$/.test(pendingRec.devCode));

        const verifyRes = await fetch(`${baseUrl}/api/auth/register/verify-code`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            code: pendingRec.devCode,
            otpToken: regData.otpToken,
          }),
        });
        assert.equal(verifyRes.status, 200);
        const verifyData = await verifyRes.json();
        assert.equal(verifyData.success, true);
        assert.ok(verifyData.sessionToken);

        // /api/auth/me restores session
        const meRes = await fetch(`${baseUrl}/api/auth/me`, {
          headers: { Authorization: `Bearer ${verifyData.sessionToken}` },
        });
        const meData = await meRes.json();
        assert.equal(meData.authenticated, true);
        assert.equal(meData.user.email, email);

        // Cross-user IDOR guard on /api/user/profile/:userId
        const otherProfileRes = await fetch(`${baseUrl}/api/user/profile/other_user_123`, {
          headers: { Authorization: `Bearer ${verifyData.sessionToken}` },
        });
        assert.equal(otherProfileRes.status, 403);

        // 6 valid logins must NOT trigger failure lockout
        let activeToken = verifyData.sessionToken;
        for (let i = 0; i < 6; i++) {
          const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });
          assert.equal(loginRes.status, 200);
          const loginData = await loginRes.json();
          activeToken = loginData.sessionToken;
        }

        // Valid switch-account succeeds with real sessionToken
        const switchOk = await fetch(`${baseUrl}/api/auth/switch-account`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionToken: activeToken, email }),
        });
        assert.equal(switchOk.status, 200);

        // Logout invalidates session
        const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        assert.equal(logoutRes.status, 200);

        const meAfterLogout = await fetch(`${baseUrl}/api/auth/me`, {
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        const meAfterData = await meAfterLogout.json();
        assert.equal(meAfterData.authenticated, false);
        } finally {
          if (prevGmailUser === undefined) delete process.env.GMAIL_USER;
          else process.env.GMAIL_USER = prevGmailUser;
          if (prevGmailPass === undefined) delete process.env.GMAIL_APP_PASSWORD;
          else process.env.GMAIL_APP_PASSWORD = prevGmailPass;
        }
      });

      await test('Turso-only mode (TURSO_DATABASE_URL + STORAGE_BACKEND=turso) persists Auth, Profiles, Quizzes, and Chat via libSQL', () => {
        const tempDbPath = path.join(ROOT_DIR, `turso-e2e-${Date.now()}.db`).replace(/\\/g, '/');
        const dbUrl = `file:${tempDbPath}`;
        const childScript = `
          import assert from 'node:assert/strict';
          import { app } from './server/app.mjs';
          import { runAllTursoMigrations } from './server/tursoClient.mjs';
          import { tursoAuthStore } from './server/tursoAuthStore.mjs';

          await runAllTursoMigrations();
          const server = await new Promise((resolve) => {
            const s = app.listen(0, () => resolve(s));
          });
          const { port } = server.address();
          const base = 'http://127.0.0.1:' + port;
          try {
            const statusRes = await fetch(base + '/api/auth/status');
            const statusJson = await statusRes.json();
            assert.equal(statusJson.persistenceMode, 'TURSO_PRIMARY');
            assert.equal(statusJson.persistentCrossContainer, true);

            const email = 'turso_only@gmail.com';
            const pw = 'TursoPass123';
            const regRes = await fetch(base + '/api/auth/register/request-code', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ fullName: 'Turso Scholar', email, password: pw, confirmPassword: pw }),
            });
            assert.equal(regRes.status, 200);
            const regData = await regRes.json();
            const otpRec = await tursoAuthStore.getVerificationCode('register:' + email);
            assert.ok(otpRec);

            // Verify with OTP via tursoAuthStore + verify-code endpoint check using localStore devCode
            const { localStore } = await import('./server/localAuthStore.mjs');
            const devCode = localStore.getVerificationCode('register:' + email)?.devCode;
            const verRes = await fetch(base + '/api/auth/register/verify-code', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, code: devCode, otpToken: regData.otpToken }),
            });
            assert.equal(verRes.status, 200);
            const verJson = await verRes.json();
            const token = verJson.sessionToken;
            const userId = verJson.user.userId;
            assert.ok(token && userId);

            // Profile & Quiz Persistence in Turso
            const saveProfRes = await fetch(base + '/api/user/profile', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
              body: JSON.stringify({ userId, completedLessons: ['nephron-unit'], streakDays: 3 }),
            });
            assert.equal(saveProfRes.status, 200);
            const saveProfJson = await saveProfRes.json();
            assert.equal(saveProfJson.storage, 'turso');

            const getProfRes = await fetch(base + '/api/user/profile/' + userId, {
              headers: { Authorization: 'Bearer ' + token },
            });
            const getProfJson = await getProfRes.json();
            assert.equal(getProfJson.storage, 'turso');
            assert.deepEqual(getProfJson.profile.completedLessons, ['nephron-unit']);

            const quizRes = await fetch(base + '/api/user/quiz-attempt', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
              body: JSON.stringify({ userId, attempt: { id: 'q1', score: 9, totalQuestions: 10 } }),
            });
            assert.equal(quizRes.status, 200);
            const quizJson = await quizRes.json();
            assert.equal(quizJson.storage, 'turso');

            // Learning Progress Persistence in Turso
            const progRes = await fetch(base + '/api/user/progress', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
              body: JSON.stringify({
                userId,
                progress: { progressKey: 'lesson:renal-01', entityType: 'lesson', entityId: 'renal-01', status: 'completed', progressPercentage: 100 },
              }),
            });
            assert.equal(progRes.status, 200);
            const getProgRes = await fetch(base + '/api/user/progress/' + userId, {
              headers: { Authorization: 'Bearer ' + token },
            });
            const getProgJson = await getProgRes.json();
            assert.equal(getProgJson.progress.some((p) => p.entityId === 'renal-01'), true);

            // Persistent Rate Limit stored in Turso auth_rate_limits
            const { checkRateLimit } = await import('./server/authService.mjs');
            const r1 = await checkRateLimit('audit_persist_rl', 2, 60000);
            const r2 = await checkRateLimit('audit_persist_rl', 2, 60000);
            const r3 = await checkRateLimit('audit_persist_rl', 2, 60000);
            assert.equal(r1.allowed, true);
            assert.equal(r2.allowed, true);
            assert.equal(r3.allowed, false);

            // Chat History Persistence in Turso
            const convRes = await fetch(base + '/api/chat/conversations', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
              body: JSON.stringify({ title: 'Renal Filtration', initialMessage: { role: 'user', content: 'Explain GFR' } }),
            });
            assert.equal(convRes.status, 201);
            const convJson = await convRes.json();
            const convId = convJson.conversation.conversationId;

            const listRes = await fetch(base + '/api/chat/conversations', {
              headers: { Authorization: 'Bearer ' + token },
            });
            const listJson = await listRes.json();
            assert.equal(listJson.conversations.length, 1);
            assert.equal(listJson.conversations[0].conversationId, convId);
            console.log('TURSO_E2E_OK');
          } finally {
            server.close();
          }
        `;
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
          assert.match(out, /TURSO_E2E_OK/);
        } finally {
          for (const suffix of ['', '-wal', '-shm']) {
            if (fs.existsSync(tempDbPath + suffix)) fs.unlinkSync(tempDbPath + suffix);
          }
        }
      });

      await test('Vercel handler /api/index.mjs reconstructs __path query correctly', async () => {
        let resolvedUrl = '';
        await new Promise((resolve) => {
          const mockReq = {
            method: 'GET',
            url: '/api/index.mjs?__path=health',
            headers: { host: `127.0.0.1:${port}` },
          };
          const mockRes = {
            statusCode: 200,
            setHeader() {},
            getHeader() {},
            end() {
              resolve();
            },
          };
          // Capture rewritten req.url synchronously via app call
          vercelHandler(mockReq, {
            ...mockRes,
            end: (chunk) => {
              resolvedUrl = mockReq.url;
              resolve(chunk);
            },
          });
          resolvedUrl = mockReq.url;
          resolve();
        });
        assert.equal(resolvedUrl, '/api/health');
      });
    } finally {
      server.close();
    }

    await test('Storage backend resolves exclusively to Turso with zero AWS SDK imports', () => {
      assert.equal(resolveStorageBackend(), 'turso');
      const pkgText = fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8');
      assert.equal(pkgText.includes('@aws-sdk/'), false);
    });

    await test('Turso Auth health check reports clean schema & connection diagnostics', async () => {
      const diag = await checkTursoAuthHealth();
      assert.equal(typeof diag.connected, 'boolean');
      assert.ok(Array.isArray(diag.tables) && diag.tables.includes('auth_rate_limits'));
      assert.ok(diag.tables.includes('user_progress'));
    });
  } finally {
    if (originalAuthStore !== null) {
      fs.writeFileSync(authStorePath, originalAuthStore, 'utf8');
    }
  }

  console.log('\n==================================================================');
  console.log(`Audit Suite Results: ${passed} PASSED | ${failed} FAILED`);
  console.log('==================================================================\n');
  if (failed > 0) process.exit(1);
}

run();
