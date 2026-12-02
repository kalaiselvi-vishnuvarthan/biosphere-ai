import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BUNDLED_DATA_DIR = path.join(__dirname, 'data');
const BUNDLED_STORE_FILE = path.join(BUNDLED_DATA_DIR, 'authStore.json');
const IS_SERVERLESS = Boolean(
  process.env.VERCEL ||
  process.env.VERCEL_ENV ||
  process.env.AWS_LAMBDA_FUNCTION_NAME
);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'biosphere-data')
  : BUNDLED_DATA_DIR;
const STORE_FILE = path.join(DATA_DIR, 'authStore.json');

// Ensure writable directory exists (on Vercel serverless, only /tmp is writable)
try {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
} catch (err) {
  console.warn('[BioSphere AI LocalStore] Could not create data dir:', err.message);
}

function initialData() {
  return {
    users: {},
    identities: {},
    verifications: {},
    sessions: {},
    registrationSequenceCounter: 0,
  };
}

let store = initialData();

function calculateShard(sequence) {
  const seq = Number(sequence) || 1;
  return ((seq - 1) % 6) + 1;
}

function ensureBackfillShards() {
  let changed = false;
  if (!store.users) store.users = {};

  // Find highest existing registration sequence
  let maxSeq = Number(store.registrationSequenceCounter) || 0;
  for (const user of Object.values(store.users)) {
    if (user.registrationSequence && typeof user.registrationSequence === 'number') {
      if (user.registrationSequence > maxSeq) {
        maxSeq = user.registrationSequence;
      }
    }
  }

  // Sort users by createdAt ascending for consistent deterministic backfill
  const userList = Object.values(store.users).sort((a, b) => {
    const tA = new Date(a.createdAt || 0).getTime();
    const tB = new Date(b.createdAt || 0).getTime();
    return tA - tB;
  });

  for (const user of userList) {
    if (!user.registrationSequence || !user.shardNumber) {
      if (!user.registrationSequence) {
        maxSeq += 1;
        user.registrationSequence = maxSeq;
      }
      if (!user.shardNumber) {
        user.shardNumber = calculateShard(user.registrationSequence);
      }
      changed = true;
    }
  }

  store.registrationSequenceCounter = maxSeq;
  if (changed) {
    saveStore();
  }
}

let memoryHydrated = false;

function loadStore() {
  try {
    const sourceFile = fs.existsSync(STORE_FILE)
      ? STORE_FILE
      : (IS_SERVERLESS && fs.existsSync(BUNDLED_STORE_FILE) ? BUNDLED_STORE_FILE : null);

    if (sourceFile) {
      const raw = fs.readFileSync(sourceFile, 'utf8');
      store = JSON.parse(raw);
      if (!store.users) store.users = {};
      if (!store.identities) store.identities = {};
      if (!store.verifications) store.verifications = {};
      if (!store.sessions) store.sessions = {};
      memoryHydrated = true;
      ensureBackfillShards();
    } else if (!memoryHydrated) {
      store = initialData();
      memoryHydrated = true;
      saveStore();
    }
  } catch (err) {
    console.error('[BioSphere AI LocalStore] Error loading local store, initializing fresh:', err.message);
    if (!memoryHydrated) {
      store = initialData();
      memoryHydrated = true;
    }
  }
}

function saveStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tempFile = `${STORE_FILE}.tmp.${Date.now()}`;
    fs.writeFileSync(tempFile, JSON.stringify(store, null, 2), 'utf8');
    fs.renameSync(tempFile, STORE_FILE);
  } catch (err) {
    console.warn('[BioSphere AI LocalStore] Non-fatal save warning (using in-memory store):', err.message);
  }
}

// Initial load
loadStore();

export const localStore = {
  isEmailAvailable(normalizedEmail) {
    loadStore();
    const identityKey = `EMAIL#${normalizedEmail}`;
    return !store.identities[identityKey];
  },

  storeVerificationCode({ email, type, codeHash, salt, expiresAt, resendCooldownUntil, pendingData, maxAttempts, devCode }) {
    loadStore();
    store.verifications[email] = {
      identifier: email,
      type,
      codeHash,
      salt,
      devCode: devCode || null,
      attempts: 0,
      maxAttempts: maxAttempts || 5,
      createdAt: new Date().toISOString(),
      expiresAt,
      resendCooldownUntil: resendCooldownUntil || (Date.now() + 60 * 1000),
      pendingData: pendingData || null,
    };
    saveStore();
    return true;
  },

  getVerificationCode(identifier) {
    loadStore();
    return store.verifications[identifier] || null;
  },

  invalidateVerificationCode(identifier) {
    loadStore();
    if (store.verifications[identifier]) {
      delete store.verifications[identifier];
      saveStore();
    }
    return true;
  },

  incrementVerificationAttempts(identifier) {
    loadStore();
    if (store.verifications[identifier]) {
      store.verifications[identifier].attempts = (store.verifications[identifier].attempts || 0) + 1;
      saveStore();
      return store.verifications[identifier].attempts;
    }
    return 1;
  },

  markVerificationCodeVerified(identifier) {
    loadStore();
    if (store.verifications[identifier]) {
      store.verifications[identifier].isVerified = true;
      saveStore();
      return true;
    }
    return false;
  },

  createUser(pendingData) {
    loadStore();
    const { fullName, email, normalizedEmail, passwordHash } = pendingData;
    const userId = `usr_${crypto.randomUUID()}`;
    const now = new Date().toISOString();

    // Concurrency-safe monotonic registration sequence & permanent shard assignment
    store.registrationSequenceCounter = (Number(store.registrationSequenceCounter) || 0) + 1;
    const registrationSequence = store.registrationSequenceCounter;
    const shardNumber = calculateShard(registrationSequence);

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

    store.users[userId] = userItem;
    store.identities[`EMAIL#${normalizedEmail}`] = {
      identityKey: `EMAIL#${normalizedEmail}`,
      userId,
      createdAt: now,
    };

    // Clean up used verification
    if (store.verifications[normalizedEmail]) {
      delete store.verifications[normalizedEmail];
    }

    saveStore();
    return userItem;
  },

  findUserByIdentifier(identifier) {
    loadStore();
    const norm = identifier.trim().toLowerCase();
    const identity = store.identities[`EMAIL#${norm}`];
    if (identity && identity.userId) {
      return store.users[identity.userId] || null;
    }
    // Direct userId search
    if (store.users[norm]) {
      return store.users[norm];
    }
    return null;
  },

  findUserById(userId) {
    loadStore();
    return store.users[userId] || null;
  },

  updateUserPassword(userId, newPasswordHash) {
    loadStore();
    const user = store.users[userId];
    if (user) {
      user.passwordHash = newPasswordHash;
      user.updatedAt = new Date().toISOString();
      saveStore();
      return true;
    }
    return false;
  },

  createSession({ userId, roles, isGuest }) {
    loadStore();
    const sessionId = `sess_${crypto.randomBytes(32).toString('hex')}`;
    const now = Math.floor(Date.now() / 1000);
    const ttl = now + 7 * 24 * 60 * 60; // 7 days

    store.sessions[sessionId] = {
      sessionId,
      userId,
      roles: roles || (isGuest ? ['guest'] : ['student']),
      isGuest: Boolean(isGuest),
      createdAt: new Date().toISOString(),
      expiresAt: ttl,
    };
    saveStore();
    return sessionId;
  },

  getSession(sessionId) {
    loadStore();
    const session = store.sessions[sessionId];
    if (!session) return null;

    const now = Math.floor(Date.now() / 1000);
    if (session.expiresAt && session.expiresAt < now) {
      delete store.sessions[sessionId];
      saveStore();
      return null;
    }
    return session;
  },

  deleteSession(sessionId) {
    loadStore();
    if (store.sessions[sessionId]) {
      delete store.sessions[sessionId];
      saveStore();
    }
    return true;
  },

  revokeAllUserSessions(userId) {
    loadStore();
    let count = 0;
    for (const [id, sess] of Object.entries(store.sessions)) {
      if (sess.userId === userId) {
        delete store.sessions[id];
        count++;
      }
    }
    if (count > 0) saveStore();
    return count;
  },
};
