/**
 * BioSphere AI — Authentication, Session & Rate-Limit Service
 *
 * Uses Turso (biosphere-turso) as the sole persistent database provider, with
 * signed HMAC tokens for stateless verification across serverless cold starts
 * and a local JSON file fallback exclusively for offline local development.
 */

import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { localStore } from './localAuthStore.mjs';
import { tursoAuthStore } from './tursoAuthStore.mjs';
import { cleanEnvValue, getConfiguredSecret, isProductionRuntime } from './envConfig.mjs';

dotenv.config();

const configuredHmac = getConfiguredSecret(['AUTH_HMAC_SECRET'], { minLength: 32 });
const productionRuntime = isProductionRuntime();
const HMAC_SECRET = configuredHmac
  ? configuredHmac
  : productionRuntime
    ? null
    : crypto.randomBytes(32).toString('hex');

export function isHmacConfigured() {
  return Boolean(configuredHmac);
}

function requireHmacSecret() {
  if (!HMAC_SECRET) {
    const err = new Error(
      'Authentication signing secret (AUTH_HMAC_SECRET) is missing, placeholder, or shorter than 32 characters in the server environment.'
    );
    err.code = 'CONFIG_MISSING_AUTH_SECRET';
    err.statusCode = 503;
    throw err;
  }
  return HMAC_SECRET;
}

// ============================================================================
// Stateless Signed Token Helpers (Serverless & Multi-Instance Resilience)
// ============================================================================

export function signStatelessOtpToken(record) {
  try {
    const payload = Buffer.from(
      JSON.stringify({
        identifier: record.identifier,
        email: record.email,
        type: record.type,
        codeHash: record.codeHash,
        salt: record.salt,
        attempts: record.attempts || 0,
        maxAttempts: record.maxAttempts || 5,
        isVerified: Boolean(record.isVerified),
        resendCooldownUntil: record.resendCooldownUntil,
        expiresAt: record.expiresAt,
        pendingData: record.pendingData || null,
      })
    ).toString('base64url');
    const sig = crypto.createHmac('sha256', requireHmacSecret()).update(`otp:${payload}`).digest('base64url');
    return `${payload}.${sig}`;
  } catch (err) {
    if (err?.code === 'CONFIG_MISSING_AUTH_SECRET') throw err;
    return null;
  }
}

export function verifyStatelessOtpToken(token, expectedEmail, expectedType) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', requireHmacSecret()).update(`otp:${payload}`).digest('base64url');
  if (sig.length !== expectedSig.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (expectedEmail && parsed.email !== normalizeEmail(expectedEmail)) return null;
    if (expectedType && parsed.type !== expectedType) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function signStatelessSessionToken({ userId, isGuest = false, expiresAt, userSummary = null }) {
  const payload = Buffer.from(
    JSON.stringify({
      sessionId: generateSessionId(),
      userId,
      isGuest: Boolean(isGuest),
      expiresAt,
      ...(userSummary ? { userSummary } : {}),
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', requireHmacSecret()).update(`sess:${payload}`).digest('base64url');
  return `sess_v1.${payload}.${sig}`;
}

export function verifyStatelessSessionToken(token) {
  if (!token || typeof token !== 'string' || !token.startsWith('sess_v1.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', requireHmacSecret()).update(`sess:${payload}`).digest('base64url');
  if (sig.length !== expectedSig.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed?.userId || Date.now() > Number(parsed.expiresAt || 0)) return null;
    return {
      sessionId: token,
      userId: parsed.userId,
      isGuest: Boolean(parsed.isGuest),
      expiresAt: Number(parsed.expiresAt),
      ...(parsed.userSummary ? { userSummary: parsed.userSummary } : {}),
    };
  } catch {
    return null;
  }
}

export function signMailRelayPayload(bodyString) {
  const secret = cleanEnvValue(process.env.MAIL_RELAY_SECRET) || requireHmacSecret();
  return crypto.createHmac('sha256', secret).update(`mailrelay:${bodyString}`).digest('hex');
}

export function verifyMailRelaySignature(bodyString, providedHex) {
  if (!providedHex || typeof providedHex !== 'string') return false;
  const secret = cleanEnvValue(process.env.MAIL_RELAY_SECRET) || (HMAC_SECRET || '');
  if (!secret) return false;
  const expectedHex = crypto.createHmac('sha256', secret).update(`mailrelay:${bodyString}`).digest('hex');
  if (providedHex.length !== expectedHex.length) return false;
  return crypto.timingSafeEqual(Buffer.from(providedHex), Buffer.from(expectedHex));
}

// ============================================================================
// Normalization & Validation Helpers
// ============================================================================

export function normalizeUsername(username) {
  if (!username || typeof username !== 'string') return '';
  return username.trim().toLowerCase();
}

export function normalizeEmail(email) {
  if (!email || typeof email !== 'string') return '';
  return email.trim().toLowerCase();
}

export function validateRegistrationInput({ fullName, email, password, confirmPassword }) {
  const errors = [];

  if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
    errors.push('Full name must be at least 2 characters long.');
  }

  const normEmail = normalizeEmail(email);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!normEmail || !emailRegex.test(normEmail)) {
    errors.push('Please enter a valid email address.');
  }

  if (!password || typeof password !== 'string' || password.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  }

  if (password !== confirmPassword) {
    errors.push('Passwords do not match.');
  }

  return {
    valid: errors.length === 0,
    errors,
    normalizedEmail: normEmail,
  };
}

// ============================================================================
// Cryptographic Helpers
// ============================================================================

export function generateVerificationCode() {
  return crypto.randomInt(100000, 1000000).toString();
}

export function hashCode(code, salt) {
  return crypto
    .createHmac('sha256', requireHmacSecret())
    .update(`${code}:${salt}`)
    .digest('hex');
}

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, 12);
}

export async function comparePassword(plainPassword, hash) {
  return bcrypt.compare(plainPassword, hash);
}

export function generateSessionId() {
  return crypto.randomBytes(32).toString('hex');
}

// ============================================================================
// Turso Auth Store Health & Read/Write Diagnostics
// ============================================================================

export async function checkTursoAuthHealth() {
  const diagnostic = {
    connected: false,
    provider: 'Turso (libSQL)',
    tables: ['auth_meta', 'auth_users', 'auth_identities', 'auth_verifications', 'auth_sessions', 'auth_rate_limits', 'user_profiles', 'user_progress', 'user_quiz_attempts'],
    readWriteTest: 'NOT_ATTEMPTED',
    error: null,
  };

  if (!tursoAuthStore.isConfigured()) {
    diagnostic.error = 'Turso database URL or auth token is not configured in server environment.';
    return diagnostic;
  }

  const probeId = `health_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  try {
    const ok = await tursoAuthStore.checkHealthReadWrite(probeId);
    if (ok) {
      diagnostic.connected = true;
      diagnostic.readWriteTest = 'PASSED';
    } else {
      diagnostic.readWriteTest = 'FAILED';
      diagnostic.error = 'Turso auth schema health write probe failed.';
    }
    return diagnostic;
  } catch (err) {
    diagnostic.error = err.message;
    diagnostic.readWriteTest = `FAILED: ${err.message}`;
    return diagnostic;
  }
}

// ============================================================================
// Identity & Account CRUD (Turso Primary + Local Dev Store Fallback)
// ============================================================================

export async function isUsernameAvailable() {
  return true;
}

export async function isEmailAvailable(normalizedEmail) {
  const norm = normalizeEmail(normalizedEmail);
  if (!norm) return false;

  const tursoAvail = await tursoAuthStore.isEmailAvailable(norm);
  if (tursoAvail === false) return false;
  if (tursoAvail === true) {
    if (isProductionRuntime()) return true;
  }
  return localStore.isEmailAvailable(norm);
}

export async function storeVerificationCode({
  email,
  type = 'register',
  code,
  pendingData = null,
  expirationMinutes = 10,
}) {
  const normEmail = normalizeEmail(email);
  const identifier = `${type}:${normEmail}`;
  const salt = crypto.randomBytes(16).toString('hex');
  const codeHash = hashCode(code.trim(), salt);
  const now = Date.now();
  const expiresAt = now + expirationMinutes * 60 * 1000;
  const resendCooldownUntil = now + 60 * 1000;

  const record = {
    identifier,
    email: normEmail,
    type,
    codeHash,
    salt,
    attempts: 0,
    maxAttempts: 5,
    isVerified: false,
    resendCooldownUntil,
    expiresAt,
    pendingData,
    createdAt: now,
  };

  await tursoAuthStore.storeVerificationCode(record);
  if (!isProductionRuntime()) {
    localStore.storeVerificationCode({
      email: identifier,
      type,
      codeHash,
      salt,
      expiresAt,
      resendCooldownUntil,
      pendingData,
      devCode: code.trim(),
    });
  }
  return record;
}

export async function getVerificationCodeRecord(email, type = 'register') {
  const normEmail = normalizeEmail(email);
  const identifier = `${type}:${normEmail}`;

  const tursoRecord = await tursoAuthStore.getVerificationCode(identifier);
  if (tursoRecord) return tursoRecord;
  if (tursoRecord === null && tursoAuthStore.isConfigured() && isProductionRuntime()) {
    return null;
  }
  return localStore.getVerificationCode(identifier);
}

export async function invalidateVerificationCode(email, type = 'register') {
  const normEmail = normalizeEmail(email);
  const identifier = `${type}:${normEmail}`;
  await tursoAuthStore.invalidateVerificationCode(identifier);
  if (!isProductionRuntime()) {
    localStore.invalidateVerificationCode(identifier);
  }
}

export async function incrementVerificationAttempts(email, type = 'register') {
  const normEmail = normalizeEmail(email);
  const identifier = `${type}:${normEmail}`;
  const attempts = await tursoAuthStore.incrementVerificationAttempts(identifier);
  if (attempts !== null) return attempts;
  return localStore.incrementVerificationAttempts(identifier);
}

export async function markVerificationCodeVerified(email, type = 'register') {
  const normEmail = normalizeEmail(email);
  const identifier = `${type}:${normEmail}`;
  await tursoAuthStore.markVerificationCodeVerified(identifier);
  if (!isProductionRuntime()) {
    return localStore.markVerificationCodeVerified(identifier);
  }
  return true;
}

export async function createUserWithIdentities(pendingData) {
  const tursoUser = await tursoAuthStore.createUserWithIdentities(pendingData);
  if (tursoUser) {
    return tursoUser;
  }
  if (isProductionRuntime()) {
    throw new Error('Turso database is unavailable to complete account registration.');
  }
  return localStore.createUser(pendingData);
}

export async function findUserByIdentifier(rawIdentifier) {
  const norm = normalizeEmail(rawIdentifier);
  if (!norm) return null;

  const tursoUser = await tursoAuthStore.findUserByIdentifier(norm);
  if (tursoUser) return tursoUser;
  if (isProductionRuntime() && tursoAuthStore.isConfigured()) return null;
  return localStore.findUserByIdentifier(norm);
}

export async function findUserById(userId) {
  if (!userId) return null;

  const tursoUser = await tursoAuthStore.findUserById(userId);
  if (tursoUser) return tursoUser;
  if (isProductionRuntime() && tursoAuthStore.isConfigured()) return null;
  return localStore.findUserById(userId);
}

export async function updateUserPassword(userId, newPasswordHash) {
  await tursoAuthStore.updateUserPassword(userId, newPasswordHash);
  if (!isProductionRuntime()) {
    localStore.updateUserPassword(userId, newPasswordHash);
  }
}

// ============================================================================
// Secure Server Sessions (Turso + Signed Stateless Fallback)
// ============================================================================

export async function createSession({ userId, isGuest = false, userAgent = '', ip = '', maxAgeMs = 7 * 24 * 60 * 60 * 1000 }) {
  const sessionId = generateSessionId();
  const now = Date.now();
  const expiresAt = now + maxAgeMs;

  const sessionItem = {
    sessionId,
    userId,
    isGuest,
    userAgent: userAgent.substring(0, 255),
    ip: ip.substring(0, 64),
    createdAt: new Date(now).toISOString(),
    expiresAt,
  };

  const savedInTurso = await tursoAuthStore.createSession(sessionItem);
  if (savedInTurso) {
    return sessionItem;
  }

  if (isProductionRuntime()) {
    const statelessId = signStatelessSessionToken({ userId, isGuest, expiresAt });
    return { ...sessionItem, sessionId: statelessId };
  }

  const localSessId = localStore.createSession({ userId, isGuest });
  return { ...sessionItem, sessionId: localSessId };
}

export async function getSession(sessionId) {
  if (!sessionId) return null;

  if (sessionId.startsWith('sess_v1.')) {
    return verifyStatelessSessionToken(sessionId);
  }

  const tursoSess = await tursoAuthStore.getSession(sessionId);
  if (tursoSess) return tursoSess;
  if (isProductionRuntime() && tursoSess === null) return null;
  return localStore.getSession(sessionId);
}

export async function deleteSession(sessionId) {
  if (!sessionId || sessionId.startsWith('sess_v1.')) return;
  await tursoAuthStore.deleteSession(sessionId);
  if (!isProductionRuntime()) {
    localStore.deleteSession(sessionId);
  }
}

export async function revokeAllUserSessions(userId) {
  if (!userId) return;
  await tursoAuthStore.revokeAllUserSessions(userId);
  if (!isProductionRuntime()) {
    localStore.revokeAllUserSessions(userId);
  }
}

// ============================================================================
// Persistent Rate Limiting (Turso Primary + Memory Cache Fallback)
// ============================================================================

const rateLimits = new Map();

function peekMemoryRateLimit(key, maxRequests = 5) {
  const now = Date.now();
  const record = rateLimits.get(key);
  if (!record || now > record.resetAt) {
    return { allowed: true, remaining: maxRequests };
  }
  if (record.count >= maxRequests) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((record.resetAt - now) / 1000)) };
  }
  return { allowed: true, remaining: maxRequests - record.count };
}

function checkMemoryRateLimit(key, maxRequests = 5, windowMs = 60000) {
  const now = Date.now();
  const record = rateLimits.get(key) || { count: 0, resetAt: now + windowMs };

  if (now > record.resetAt) {
    record.count = 1;
    record.resetAt = now + windowMs;
    rateLimits.set(key, record);
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (record.count >= maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  record.count += 1;
  rateLimits.set(key, record);
  return { allowed: true, remaining: maxRequests - record.count };
}

export async function peekRateLimit(key, maxRequests = 5) {
  const tursoRes = await tursoAuthStore.peekRateLimit(key, maxRequests);
  if (tursoRes) return tursoRes;
  return peekMemoryRateLimit(key, maxRequests);
}

export async function clearRateLimit(key) {
  rateLimits.delete(key);
  await tursoAuthStore.clearRateLimit(key);
}

export async function checkRateLimit(key, maxRequests = 5, windowMs = 60000) {
  const tursoRes = await tursoAuthStore.checkRateLimit(key, maxRequests, windowMs);
  if (tursoRes) return tursoRes;
  return checkMemoryRateLimit(key, maxRequests, windowMs);
}

