/**
 * Shared environment sanitization and configuration helpers for BioSphere AI backend.
 * Centralizes placeholder rejection, runtime detection, and credential normalization
 * so every server module enforces identical rules.
 */
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

const PLACEHOLDER_PREFIX_RE =
  /^(?:your_|change_?me|replace_|paste_|placeholder|example|todo|xxx|undefined|null|none|<[^>]+>)/i;

let envLoaded = false;
export function loadLocalEnv() {
  if (envLoaded) return;
  envLoaded = true;
  if (process.env.VERCEL || process.env.RENDER) return;
  const cwd = process.cwd();
  const candidates = ['.env.development.local', '.env.local', '.env'];
  for (const file of candidates) {
    const full = path.join(cwd, file);
    if (fs.existsSync(full)) {
      dotenv.config({ path: full, quiet: true });
    }
  }
}

loadLocalEnv();

export function cleanEnvValue(value) {
  if (typeof value !== 'string') return '';
  let trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function isPlaceholderValue(value) {
  const cleaned = cleanEnvValue(value);
  if (!cleaned) return true;
  const lower = cleaned.toLowerCase();
  return (
    PLACEHOLDER_PREFIX_RE.test(lower) ||
    lower.includes('-example.') ||
    lower.endsWith('@example.com') ||
    lower === 'your_email@gmail.com'
  );
}

export function isProductionRuntime() {
  return Boolean(
    process.env.VERCEL ||
      process.env.VERCEL_ENV === 'production' ||
      process.env.VERCEL_ENV === 'preview' ||
      process.env.RENDER ||
      process.env.RENDER_SERVICE_ID ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.NODE_ENV === 'production'
  );
}

export function getConfiguredSecret(envNames, { minLength = 1 } = {}) {
  const names = Array.isArray(envNames) ? envNames : [envNames];
  for (const name of names) {
    const val = cleanEnvValue(process.env[name]);
    if (!isPlaceholderValue(val) && val.length >= minLength) {
      return val;
    }
  }
  return '';
}

export function getSafeAwsCredentials() {
  const accessKeyId = cleanEnvValue(process.env.AWS_ACCESS_KEY_ID);
  const secretAccessKey = cleanEnvValue(process.env.AWS_SECRET_ACCESS_KEY);
  const sessionToken = cleanEnvValue(process.env.AWS_SESSION_TOKEN);

  const hasAny = Boolean(accessKeyId || secretAccessKey);
  if (isPlaceholderValue(accessKeyId) || isPlaceholderValue(secretAccessKey)) {
    return {
      configured: false,
      hasPlaceholder: hasAny,
      credentials: null,
    };
  }

  return {
    configured: true,
    hasPlaceholder: false,
    credentials: {
      accessKeyId,
      secretAccessKey,
      ...(sessionToken && !isPlaceholderValue(sessionToken) ? { sessionToken } : {}),
    },
  };
}

export function isTursoUrlConfigured(url, token) {
  const cleanUrl = cleanEnvValue(url);
  if (!cleanUrl || isPlaceholderValue(cleanUrl)) {
    return false;
  }
  if (cleanUrl.startsWith('file:') && !isProductionRuntime()) {
    return cleanUrl.length > 5;
  }
  const cleanToken = cleanEnvValue(token);
  if (isPlaceholderValue(cleanToken)) {
    return false;
  }
  return /^libsql:\/\//i.test(cleanUrl) || /^https?:\/\//i.test(cleanUrl);
}

export function isAnyTursoConfigured() {
  if (
    isTursoUrlConfigured(
      cleanEnvValue(process.env.TURSO_DATABASE_URL),
      cleanEnvValue(process.env.TURSO_AUTH_TOKEN)
    )
  ) {
    return true;
  }
  for (let i = 1; i <= 6; i++) {
    if (
      isTursoUrlConfigured(
        cleanEnvValue(process.env[`TURSO_TRAINING_LOG_${i}_URL`]),
        cleanEnvValue(process.env[`TURSO_TRAINING_LOG_${i}_AUTH_TOKEN`])
      )
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Determine active primary persistence backend.
 * Uses Turso by default whenever configured (or when STORAGE_BACKEND=turso) so all
 * login, OTP, sessions, user profiles, quizzes, and chat history run on Turso cleanly.
 */
export function resolveStorageBackend() {
  const explicit = cleanEnvValue(process.env.STORAGE_BACKEND).toLowerCase();
  if (explicit === 'dynamodb') return 'dynamodb';
  if (explicit === 'turso') return 'turso';
  if (isAnyTursoConfigured()) return 'turso';
  if (getSafeAwsCredentials().configured) return 'dynamodb';
  return 'turso';
}
