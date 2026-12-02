import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import {
  DynamoDBClient,
  CreateTableCommand,
  DescribeTableCommand,
  ListTablesCommand,
} from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand,
  TransactWriteCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';
import dotenv from 'dotenv';
import { localStore } from './localAuthStore.mjs';
import { calculateShardNumber } from './tursoClient.mjs';

dotenv.config();

const HMAC_SECRET = process.env.AUTH_HMAC_SECRET || 'biosphere-auth-secret-key-3databases-2026';
const region = process.env.AWS_REGION || 'us-east-1';

// Support standard AWS credentials from environment or AWS credential chain
const clientConfig = { region };
if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  clientConfig.credentials = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  };
}

export const rawClient = new DynamoDBClient(clientConfig);
export const docClient = DynamoDBDocumentClient.from(rawClient, {
  marshallOptions: { removeUndefinedValues: true },
});

export const TABLE_USERS = process.env.DYNAMODB_TABLE_USERS || 'BioSphere_Users';
export const TABLE_IDENTITIES = process.env.DYNAMODB_TABLE_IDENTITIES || 'BioSphere_IdentityMappings';
export const TABLE_VERIFICATIONS = process.env.DYNAMODB_TABLE_VERIFICATIONS || 'BioSphere_VerificationCodes';
export const TABLE_SESSIONS = process.env.DYNAMODB_TABLE_SESSIONS || 'BioSphere_Sessions';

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

/**
 * Validate registration inputs:
 * - Full name: at least 2 characters
 * - Email: valid email format
 * - Password: at least 8 characters (letters only, numbers only, or combination accepted)
 * - Confirm password: must match
 */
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

  // Password Requirement: At least 8 characters. Accepts letters only, numbers only, or any combination.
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

/**
 * Generate a cryptographically secure 6-digit numeric OTP
 */
export function generateVerificationCode() {
  return crypto.randomInt(100000, 1000000).toString();
}

/**
 * Compute HMAC-SHA256 hash of a code with salt
 */
export function hashCode(code, salt) {
  return crypto
    .createHmac('sha256', HMAC_SECRET)
    .update(`${code}:${salt}`)
    .digest('hex');
}

/**
 * Hash password securely with bcryptjs (salt rounds: 12)
 */
export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, 12);
}

/**
 * Compare password against bcrypt hash
 */
export async function comparePassword(plainPassword, hash) {
  return bcrypt.compare(plainPassword, hash);
}

/**
 * Generate a cryptographically secure session ID (64 hex characters)
 */
export function generateSessionId() {
  return crypto.randomBytes(32).toString('hex');
}

// ============================================================================
// DynamoDB Health and Read/Write Diagnostics
// ============================================================================

/**
 * Perform a real read/write test against configured DynamoDB resources.
 */
export async function checkDynamoHealth() {
  const diagnostic = {
    connected: false,
    region,
    tables: {
      usersTable: TABLE_USERS,
      identitiesTable: TABLE_IDENTITIES,
      verificationsTable: TABLE_VERIFICATIONS,
      sessionsTable: TABLE_SESSIONS,
    },
    tablesStatus: {},
    readWriteTest: 'NOT_ATTEMPTED',
    error: null,
    scpDenial: false,
    remediation: null,
    localFallbackActive: true,
  };

  try {
    const listRes = await rawClient.send(new ListTablesCommand({}));
    const existing = listRes.TableNames || [];

    for (const [key, name] of Object.entries(diagnostic.tables)) {
      diagnostic.tablesStatus[name] = existing.includes(name) ? 'EXISTS' : 'MISSING';
    }

    const testKey = `__health_test_${Date.now()}__`;
    try {
      await docClient.send(
        new PutCommand({
          TableName: TABLE_VERIFICATIONS,
          Item: {
            identifier: testKey,
            testValue: 'biosphere_health_check',
            expiresAt: Date.now() + 60000,
          },
        })
      );

      const getRes = await docClient.send(
        new GetCommand({
          TableName: TABLE_VERIFICATIONS,
          Key: { identifier: testKey },
        })
      );

      await docClient.send(
        new DeleteCommand({
          TableName: TABLE_VERIFICATIONS,
          Key: { identifier: testKey },
        })
      );

      if (getRes.Item && getRes.Item.testValue === 'biosphere_health_check') {
        diagnostic.readWriteTest = 'PASSED';
        diagnostic.connected = true;
      } else {
        diagnostic.readWriteTest = 'READ_MISMATCH';
      }
    } catch (rwErr) {
      diagnostic.readWriteTest = `FAILED: ${rwErr.message}`;
    }

    return diagnostic;
  } catch (err) {
    const errMsg = err.message || '';
    const isScp = errMsg.includes('service control policy') || errMsg.includes('explicit deny');

    diagnostic.connected = false;
    diagnostic.error = err.message;
    diagnostic.scpDenial = isScp;

    if (isScp) {
      diagnostic.remediation =
        'AWS Organization SCP policy explicitly denies DynamoDB actions on this account. Local persistent store is active so authentication works smoothly.';
    }

    return diagnostic;
  }
}

// ============================================================================
// Identity & Uniqueness Checking
// ============================================================================

/**
 * Check if a normalized username is available (Legacy stub)
 */
export async function isUsernameAvailable(normalizedUsername) {
  return true;
}

/**
 * Check if a normalized email is available
 */
export async function isEmailAvailable(normalizedEmail) {
  const norm = normalizeEmail(normalizedEmail);
  if (!norm) return false;

  try {
    const res = await docClient.send(
      new GetCommand({
        TableName: TABLE_IDENTITIES,
        Key: { identityKey: `EMAIL#${norm}` },
      })
    );
    return !res.Item;
  } catch (err) {
    console.warn(`[BioSphere AI Auth] DynamoDB email check fallback (${err.message}). Using local store.`);
    return localStore.isEmailAvailable(norm);
  }
}

// ============================================================================
// Verification Code Storage (Hashed, Single-Use, 10-Min Expiry)
// ============================================================================

/**
 * Store a verification code in DynamoDB with fallback to local store.
 */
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
    resendCooldownUntil,
    expiresAt,
    pendingData,
    createdAt: now,
  };

  try {
    await docClient.send(
      new PutCommand({
        TableName: TABLE_VERIFICATIONS,
        Item: record,
      })
    );
    return record;
  } catch (err) {
    console.warn(`[BioSphere AI Auth] DynamoDB storeVerificationCode fallback (${err.message}). Using local store.`);
    localStore.storeVerificationCode({
      email: identifier,
      type,
      codeHash,
      salt,
      devCode: code.trim(),
      expiresAt,
      resendCooldownUntil,
      pendingData,
      maxAttempts: 5,
    });
    return { ...record, devCode: code.trim() };
  }
}

/**
 * Fetch a verification code record from DynamoDB with fallback.
 */
export async function getVerificationCodeRecord(email, type = 'register') {
  const normEmail = normalizeEmail(email);
  const identifier = `${type}:${normEmail}`;

  try {
    const res = await docClient.send(
      new GetCommand({
        TableName: TABLE_VERIFICATIONS,
        Key: { identifier },
      })
    );
    return res.Item || null;
  } catch (err) {
    console.warn(`[BioSphere AI Auth] DynamoDB getVerificationCodeRecord fallback (${err.message}). Using local store.`);
    return localStore.getVerificationCode(identifier);
  }
}

/**
 * Invalidate / delete a verification code record with fallback.
 */
export async function invalidateVerificationCode(email, type = 'register') {
  const normEmail = normalizeEmail(email);
  const identifier = `${type}:${normEmail}`;

  try {
    await docClient.send(
      new DeleteCommand({
        TableName: TABLE_VERIFICATIONS,
        Key: { identifier },
      })
    );
  } catch (err) {
    console.warn(`[BioSphere AI Auth] DynamoDB invalidateVerificationCode fallback (${err.message}). Using local store.`);
    localStore.invalidateVerificationCode(identifier);
  }
}

/**
 * Increment incorrect attempt count with fallback.
 */
export async function incrementVerificationAttempts(email, type = 'register') {
  const normEmail = normalizeEmail(email);
  const identifier = `${type}:${normEmail}`;

  try {
    const res = await docClient.send(
      new UpdateCommand({
        TableName: TABLE_VERIFICATIONS,
        Key: { identifier },
        UpdateExpression: 'SET attempts = if_not_exists(attempts, :zero) + :inc',
        ExpressionAttributeValues: {
          ':zero': 0,
          ':inc': 1,
        },
        ReturnValues: 'UPDATED_NEW',
      })
    );
    return res.Attributes?.attempts || 1;
  } catch (err) {
    console.warn(`[BioSphere AI Auth] DynamoDB incrementVerificationAttempts fallback (${err.message}). Using local store.`);
    return localStore.incrementVerificationAttempts(identifier);
  }
}

/**
 * Mark a verification code as verified in DynamoDB or local fallback.
 */
export async function markVerificationCodeVerified(email, type = 'register') {
  const normEmail = normalizeEmail(email);
  const identifier = `${type}:${normEmail}`;

  try {
    await docClient.send(
      new UpdateCommand({
        TableName: TABLE_VERIFICATIONS,
        Key: { identifier },
        UpdateExpression: 'SET isVerified = :val',
        ExpressionAttributeValues: {
          ':val': true,
        },
      })
    );
    return true;
  } catch (err) {
    console.warn(`[BioSphere AI Auth] DynamoDB markVerificationCodeVerified fallback (${err.message}). Using local store.`);
    return localStore.markVerificationCodeVerified(identifier);
  }
}

// ============================================================================
// User Account Creation with Atomic Transactions & Fallback
// ============================================================================

/**
 * Create a new user account with fallback to persistent local store.
 */
export async function createUserWithIdentities(pendingData) {
  const {
    fullName,
    email,
    normalizedEmail,
    passwordHash,
  } = pendingData;

  const userId = `usr_${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  // Concurrency-safe monotonic registration sequence & permanent shard assignment
  let registrationSequence = 1;
  try {
    const seqRes = await docClient.send(
      new UpdateCommand({
        TableName: TABLE_USERS,
        Key: { userId: '__METADATA_REGISTRATION_SEQUENCE__' },
        UpdateExpression: 'SET currentSequence = if_not_exists(currentSequence, :zero) + :inc',
        ExpressionAttributeValues: { ':zero': 0, ':inc': 1 },
        ReturnValues: 'UPDATED_NEW',
      })
    );
    registrationSequence = seqRes.Attributes?.currentSequence || 1;
  } catch (seqErr) {
    // Falls through, local fallback or default
  }
  const shardNumber = calculateShardNumber(registrationSequence);

  const userItem = {
    userId,
    fullName: fullName.trim(),
    email: email.trim(),
    normalizedEmail,
    passwordHash,
    isEmailVerified: true,
    status: 'active',
    createdAt: now,
    updatedAt: now,
    streakDays: 1,
    roles: ['student'],
    registrationSequence,
    shardNumber,
    preferences: {
      theme: 'dark',
      difficultyLevel: 'foundation',
      autoRotate3D: false,
    },
  };

  const transactItems = [
    {
      Put: {
        TableName: TABLE_USERS,
        Item: userItem,
        ConditionExpression: 'attribute_not_exists(userId)',
      },
    },
    {
      Put: {
        TableName: TABLE_IDENTITIES,
        Item: {
          identityKey: `EMAIL#${normalizedEmail}`,
          userId,
          createdAt: now,
        },
        ConditionExpression: 'attribute_not_exists(identityKey)',
      },
    },
  ];

  try {
    await docClient.send(
      new TransactWriteCommand({
        TransactItems: transactItems,
      })
    );
    return userItem;
  } catch (err) {
    if (err.name === 'TransactionCanceledException') {
      throw new Error('An account with this email address has already been registered. Please log in.');
    }
    console.warn(`[BioSphere AI Auth] DynamoDB createUserWithIdentities fallback (${err.message}). Using local store.`);
    return localStore.createUser(pendingData);
  }
}

/**
 * Find user by email using identity mapping with fallback.
 */
export async function findUserByIdentifier(rawIdentifier) {
  const norm = (rawIdentifier || '').trim().toLowerCase();
  if (!norm) return null;

  try {
    const mappingRes = await docClient.send(
      new GetCommand({
        TableName: TABLE_IDENTITIES,
        Key: { identityKey: `EMAIL#${norm}` },
      })
    );

    if (!mappingRes.Item || !mappingRes.Item.userId) {
      return null;
    }

    const userRes = await docClient.send(
      new GetCommand({
        TableName: TABLE_USERS,
        Key: { userId: mappingRes.Item.userId },
      })
    );

    return userRes.Item || null;
  } catch (err) {
    console.warn(`[BioSphere AI Auth] DynamoDB findUserByIdentifier fallback (${err.message}). Using local store.`);
    return localStore.findUserByIdentifier(norm);
  }
}

/**
 * Find user by ID with fallback.
 */
export async function findUserById(userId) {
  if (!userId) return null;

  try {
    const res = await docClient.send(
      new GetCommand({
        TableName: TABLE_USERS,
        Key: { userId },
      })
    );
    const item = res.Item;
    if (item && (!item.shardNumber || !item.registrationSequence)) {
      if (!item.registrationSequence) item.registrationSequence = 1;
      if (!item.shardNumber) item.shardNumber = calculateShardNumber(item.registrationSequence);
    }
    return item || null;
  } catch (err) {
    console.warn(`[BioSphere AI Auth] DynamoDB findUserById fallback (${err.message}). Using local store.`);
    return localStore.findUserById(userId);
  }
}

/**
 * Update user's password hash with fallback.
 */
export async function updateUserPassword(userId, newPasswordHash) {
  const now = new Date().toISOString();

  try {
    await docClient.send(
      new UpdateCommand({
        TableName: TABLE_USERS,
        Key: { userId },
        UpdateExpression: 'SET passwordHash = :p, updatedAt = :u',
        ExpressionAttributeValues: {
          ':p': newPasswordHash,
          ':u': now,
        },
      })
    );
  } catch (err) {
    console.warn(`[BioSphere AI Auth] DynamoDB updateUserPassword fallback (${err.message}). Using local store.`);
    localStore.updateUserPassword(userId, newPasswordHash);
  }
}

// ============================================================================
// Secure Server Sessions with Fallback
// ============================================================================

/**
 * Create a new session with fallback.
 */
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

  try {
    await docClient.send(
      new PutCommand({
        TableName: TABLE_SESSIONS,
        Item: sessionItem,
      })
    );
    return sessionItem;
  } catch (err) {
    console.warn(`[BioSphere AI Auth] DynamoDB createSession fallback (${err.message}). Using local store.`);
    const localSessId = localStore.createSession({ userId, isGuest });
    return { ...sessionItem, sessionId: localSessId };
  }
}

/**
 * Retrieve session by ID with fallback.
 */
export async function getSession(sessionId) {
  if (!sessionId) return null;

  try {
    const res = await docClient.send(
      new GetCommand({
        TableName: TABLE_SESSIONS,
        Key: { sessionId },
      })
    );

    const session = res.Item;
    if (!session) return null;

    if (Date.now() > session.expiresAt) {
      await deleteSession(sessionId);
      return null;
    }

    return session;
  } catch (err) {
    return localStore.getSession(sessionId);
  }
}

/**
 * Delete session with fallback.
 */
export async function deleteSession(sessionId) {
  if (!sessionId) return;

  try {
    await docClient.send(
      new DeleteCommand({
        TableName: TABLE_SESSIONS,
        Key: { sessionId },
      })
    );
  } catch (err) {
    localStore.deleteSession(sessionId);
  }
}

/**
 * Revoke all sessions belonging to a specific user with fallback.
 */
export async function revokeAllUserSessions(userId) {
  if (!userId) return;

  try {
    const scanRes = await docClient.send(
      new ScanCommand({
        TableName: TABLE_SESSIONS,
        FilterExpression: 'userId = :uid',
        ExpressionAttributeValues: { ':uid': userId },
      })
    );

    if (scanRes.Items && scanRes.Items.length > 0) {
      for (const item of scanRes.Items) {
        await deleteSession(item.sessionId);
      }
    }
  } catch (err) {
    localStore.revokeAllUserSessions(userId);
  }
}

// ============================================================================
// In-Memory Rate Limiting for Endpoint Protection
// ============================================================================

const rateLimits = new Map();

export function checkRateLimit(key, maxRequests = 5, windowMs = 60000) {
  const now = Date.now();
  const record = rateLimits.get(key) || { count: 0, resetAt: now + windowMs };

  if (now > record.resetAt) {
    record.count = 1;
    record.resetAt = now + windowMs;
    rateLimits.set(key, record);
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (record.count >= maxRequests) {
    const retryAfterSeconds = Math.ceil((record.resetAt - now) / 1000);
    return { allowed: false, retryAfterSeconds };
  }

  record.count += 1;
  rateLimits.set(key, record);
  return { allowed: true, remaining: maxRequests - record.count };
}
