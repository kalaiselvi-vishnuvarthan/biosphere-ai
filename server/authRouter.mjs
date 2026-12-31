import express from 'express';
import {
  normalizeEmail,
  validateRegistrationInput,
  generateVerificationCode,
  hashCode,
  hashPassword,
  comparePassword,
  isEmailAvailable,
  storeVerificationCode,
  getVerificationCodeRecord,
  invalidateVerificationCode,
  incrementVerificationAttempts,
  createUserWithIdentities,
  findUserByIdentifier,
  findUserById,
  updateUserPassword,
  createSession,
  getSession,
  deleteSession,
  revokeAllUserSessions,
  generateSessionId,
  checkRateLimit,
  peekRateLimit,
  clearRateLimit,
  checkTursoAuthHealth,
  isHmacConfigured,
  markVerificationCodeVerified,
  signStatelessOtpToken,
  verifyStatelessOtpToken,
  verifyMailRelaySignature,
} from './authService.mjs';
import { tursoAuthStore } from './tursoAuthStore.mjs';
import {
  sendVerificationEmail,
  sendViaDirectSmtp,
  verifyMailConnection,
  isGmailConfigured,
} from './mailer.mjs';
import { isProductionRuntime } from './envConfig.mjs';

export const authRouter = express.Router();

const COOKIE_NAME = 'biosphere_session';

function getCookieOptions(req, maxAgeMs = 7 * 24 * 60 * 60 * 1000) {
  const isHttps = Boolean(
    req?.secure ||
      req?.headers?.['x-forwarded-proto'] === 'https' ||
      isProductionRuntime()
  );
  const crossSite = process.env.CROSS_SITE_COOKIES === 'true';
  return {
    httpOnly: true,
    secure: crossSite ? true : isHttps,
    sameSite: crossSite ? 'none' : 'lax',
    maxAge: maxAgeMs,
    path: '/',
  };
}

function getClearCookieOptions(req) {
  const opts = getCookieOptions(req);
  delete opts.maxAge;
  return opts;
}

/**
 * Extract session ID from Authorization Bearer header (explicit client token)
 * or fallback to HttpOnly cookie
 */
export function extractSessionId(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    if (token) return token;
  }
  if (req.cookies && req.cookies[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME];
  }
  return null;
}

/**
 * GET /api/auth/status
 * Real health & connectivity status of DynamoDB and Gmail SMTP
 */
authRouter.get('/status', async (_req, res) => {
  try {
    const [mailCheck, tursoCheck] = await Promise.all([
      verifyMailConnection(),
      checkTursoAuthHealth(),
    ]);

    const persistentCrossContainer = Boolean(tursoCheck.connected || tursoAuthStore.isConfigured());

    res.json({
      success: true,
      authMode: 'TURSO_AND_GMAIL',
      hmacConfigured: isHmacConfigured(),
      persistenceMode: tursoAuthStore.isConfigured()
        ? 'TURSO_PRIMARY'
        : isProductionRuntime()
          ? 'DEGRADED_EPHEMERAL'
          : 'LOCAL_FILE_STORE',
      persistentCrossContainer,
      tursoAuth: {
        configured: tursoAuthStore.isConfigured(),
        connected: tursoCheck.connected,
        readWriteTest: tursoCheck.readWriteTest,
        persistentCrossContainer: tursoAuthStore.isConfigured(),
        error: tursoCheck.error || null,
      },
      gmail: {
        configured: isGmailConfigured(),
        transport: mailCheck.transport || 'unconfigured',
        status: mailCheck.status,
        sender: mailCheck.sender || null,
        message: mailCheck.message || mailCheck.error,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/auth/internal-mail-relay
 * Signed HTTPS endpoint (Port 443) enabling a Render Free backend to relay OTP emails
 * through Vercel Serverless Functions using standard Gmail SMTP credentials.
 */
authRouter.post('/internal-mail-relay', async (req, res) => {
  const sig = req.headers['x-biosphere-mail-signature'];
  const payloadStr = JSON.stringify(req.body || {});
  if (!verifyMailRelaySignature(payloadStr, sig)) {
    return res.status(401).json({ success: false, error: 'Unauthorized mail relay request.' });
  }

  const { toEmail, recipientName, code, type, ts } = req.body || {};
  if (!toEmail || !code || Math.abs(Date.now() - Number(ts || 0)) > 120000) {
    return res.status(400).json({ success: false, error: 'Invalid or expired relay payload.' });
  }

  try {
    const result = await sendViaDirectSmtp({ toEmail, recipientName, code, type });
    return res.json(result);
  } catch (err) {
    return res.status(503).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/auth/check-username (Legacy compatibility: always available)
 */
authRouter.post('/check-username', (req, res) => {
  res.json({ available: true, message: 'Username is not required.' });
});

/**
 * POST /api/auth/register/request-code
 * Validate registration details and dispatch 6-digit OTP via Gmail SMTP
 */
authRouter.post('/register/request-code', async (req, res) => {
  const clientIp = req.ip || req.headers['x-forwarded-for'] || 'unknown';
  const rateKey = `reg_req:${clientIp}`;
  const rate = await checkRateLimit(rateKey, 6, 60000); // 6 attempts per minute
  if (!rate.allowed) {
    return res.status(429).json({
      success: false,
      error: `Too many registration attempts. Please wait ${rate.retryAfterSeconds} seconds.`,
    });
  }

  const { fullName, email, password, confirmPassword } = req.body;

  const hasPassword = Boolean(password || confirmPassword);
  let normalizedEmail = '';

  if (hasPassword) {
    const validation = validateRegistrationInput({ fullName: fullName || 'User', email, password, confirmPassword });
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        errors: validation.errors,
        error: validation.errors[0],
      });
    }
    normalizedEmail = validation.normalizedEmail;
  } else {
    const norm = normalizeEmail(email);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!norm || !emailRegex.test(norm)) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    }
    normalizedEmail = norm;
  }

  try {
    // 1. Check email availability in Turso
    const emailAvail = await isEmailAvailable(normalizedEmail);
    if (!emailAvail) {
      return res.status(409).json({
        success: false,
        error: 'An account with this email address already exists. Please log in or reset your password.',
      });
    }

    // 1b. Enforce 60s per-email resend cooldown on repeated registration code requests
    const existingPending = await getVerificationCodeRecord(normalizedEmail, 'register');
    if (existingPending && Date.now() < existingPending.resendCooldownUntil && Date.now() < existingPending.expiresAt) {
      const remainingSec = Math.max(1, Math.ceil((existingPending.resendCooldownUntil - Date.now()) / 1000));
      return res.status(429).json({
        success: false,
        error: `Please wait ${remainingSec} seconds before requesting another verification code.`,
      });
    }

    // 2. Generate cryptographically secure 6-digit numeric OTP and hash password if provided
    const code = generateVerificationCode();
    const passwordHash = (password && password.length >= 8) ? await hashPassword(password) : null;

    // 3. Store hashed verification record in Turso (+ local dev fallback)
    const storedRecord = await storeVerificationCode({
      email: normalizedEmail,
      type: 'register',
      code,
      pendingData: {
        fullName: (fullName && fullName.trim()) || 'User',
        email: email.trim(),
        normalizedEmail,
        passwordHash,
      },
      expirationMinutes: 10,
    });
    const otpToken = signStatelessOtpToken(storedRecord);

    // 4. Send verification email via Gmail SMTP
    try {
      const mailRes = await sendVerificationEmail({
        toEmail: email.trim(),
        recipientName: (fullName && fullName.trim()) || 'Student',
        code,
        type: 'register',
      });

      const message = mailRes.devFallback
        ? `A 6-digit verification code has been dispatched. (Console Dev Mode: Check your server terminal for your code, or set GMAIL_USER in .env for inbox delivery).`
        : `A 6-digit verification code has been dispatched to ${email.trim()} via Gmail. Please check your inbox and spam folder.`;

      if (mailRes.devFallback && !isProductionRuntime()) {
        console.log(`\n======================================================`);
        console.log(`[BioSphere AI Auth] REGISTER OTP (DEV) for ${email.trim()}: [ ${code} ]`);
        console.log(`======================================================\n`);
      }

      res.json({
        success: true,
        message,
        normalizedEmail,
        ...(otpToken ? { otpToken } : {}),
      });
    } catch (mailErr) {
      // Invalidate pending code if email delivery fails
      await invalidateVerificationCode(normalizedEmail, 'register');
      console.error(`[BioSphere AI Auth] Registration OTP email error for ${normalizedEmail}:`, mailErr.message);
      res.status(503).json({
        success: false,
        error: mailErr.message || 'Failed to dispatch verification code via Gmail.',
      });
    }
  } catch (err) {
    console.error(`[BioSphere AI Auth] Registration request error:`, err.message);
    res.status(err.statusCode || 500).json({
      success: false,
      ...(err.code ? { errorCode: err.code } : {}),
      error: err.message || 'Database error during registration request.',
    });
  }
});

/**
 * POST /api/auth/register/verify-otp
 * Step to verify 6-digit OTP inline before account creation
 */
authRouter.post('/register/verify-otp', async (req, res) => {
  const { email, code, otpToken } = req.body;
  if (!email || !code) {
    return res.status(400).json({ success: false, error: 'Email and 6-digit verification code are required.' });
  }

  const normEmail = normalizeEmail(email);

  try {
    const dbRecord = await getVerificationCodeRecord(normEmail, 'register');
    const record = dbRecord || verifyStatelessOtpToken(otpToken, normEmail, 'register');
    if (!record) {
      return res.status(400).json({
        success: false,
        error: 'No active verification session or OTP expired. Please click "Send OTP" to request a new code.',
      });
    }

    if (Date.now() > record.expiresAt) {
      await invalidateVerificationCode(normEmail, 'register');
      return res.status(400).json({
        success: false,
        error: 'Verification code has expired (valid for 10 minutes). Please request a new code.',
      });
    }

    if (record.attempts >= record.maxAttempts) {
      await invalidateVerificationCode(normEmail, 'register');
      return res.status(429).json({
        success: false,
        error: 'Too many incorrect attempts. Please request a new verification code.',
      });
    }

    const submittedHash = hashCode(code.trim(), record.salt);
    if (submittedHash !== record.codeHash) {
      await incrementVerificationAttempts(normEmail, 'register');
      const remaining = record.maxAttempts - (record.attempts + 1);
      return res.status(400).json({
        success: false,
        error: `Invalid verification code. ${remaining} attempt(s) remaining.`,
      });
    }

    // Mark verified in record & reissue signed verified token for serverless resilience
    if (dbRecord) {
      await markVerificationCodeVerified(normEmail, 'register');
    }
    const verifiedOtpToken = signStatelessOtpToken({ ...record, isVerified: true });

    res.json({
      success: true,
      message: 'Email address verified successfully!',
      ...(verifiedOtpToken ? { otpToken: verifiedOtpToken } : {}),
    });
  } catch (err) {
    console.error(`[BioSphere AI Auth] Error verifying register OTP:`, err.message);
    res.status(500).json({ success: false, error: 'Failed to verify OTP code.' });
  }
});

/**
 * POST /api/auth/register/verify-code
 * Validate 6-digit OTP, activate account in DynamoDB, and auto-login
 */
authRouter.post('/register/verify-code', async (req, res) => {
  const { email, code, fullName, password, confirmPassword, otpToken } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, error: 'Email address is required.' });
  }

  const normEmail = normalizeEmail(email);

  try {
    const dbRecord = await getVerificationCodeRecord(normEmail, 'register');
    const record = dbRecord || verifyStatelessOtpToken(otpToken, normEmail, 'register');
    if (!record) {
      return res.status(400).json({
        success: false,
        error: 'No pending registration found for this email, or code has expired. Please click "Send OTP" to request a new code.',
      });
    }

    // Check expiration (10 minutes)
    if (Date.now() > record.expiresAt) {
      await invalidateVerificationCode(normEmail, 'register');
      return res.status(400).json({
        success: false,
        error: 'Verification code has expired (valid for 10 minutes). Please request a new code.',
      });
    }

    // Check incorrect attempt limits
    if (record.attempts >= record.maxAttempts) {
      await invalidateVerificationCode(normEmail, 'register');
      return res.status(429).json({
        success: false,
        error: 'Too many incorrect attempts. For security, this verification code has been invalidated. Please register again.',
      });
    }

    // Verify code or check pre-verified status
    const isAlreadyVerified = record.isVerified === true;
    if (!isAlreadyVerified) {
      if (!code) {
        return res.status(400).json({ success: false, error: '6-digit verification code is required.' });
      }
      const submittedHash = hashCode(code.trim(), record.salt);
      if (submittedHash !== record.codeHash) {
        await incrementVerificationAttempts(normEmail, 'register');
        const remaining = record.maxAttempts - (record.attempts + 1);
        return res.status(400).json({
          success: false,
          error: `Invalid verification code. ${remaining} attempt(s) remaining.`,
        });
      }
    }

    // Code is valid! Invalidate code so it is single use
    await invalidateVerificationCode(normEmail, 'register');

    // Create user with atomic identity mappings in DynamoDB
    const pending = record.pendingData || {};
    if (fullName && fullName.trim()) {
      pending.fullName = fullName.trim();
    }
    if (password) {
      if (password.length < 8) {
        return res.status(400).json({ success: false, error: 'Password must be at least 8 characters long.' });
      }
      if (confirmPassword && password !== confirmPassword) {
        return res.status(400).json({ success: false, error: 'Passwords do not match.' });
      }
      pending.passwordHash = await hashPassword(password);
    }

    if (!pending.passwordHash) {
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters long.' });
    }
    if (!pending.fullName || pending.fullName.trim().length < 2) {
      pending.fullName = (email || '').split('@')[0] || 'User';
    }

    const newUser = await createUserWithIdentities(pending);

    // Create active session cookie for seamless one-step onboarding
    let sessionToken = null;
    try {
      const session = await createSession({
        userId: newUser.userId,
        isGuest: false,
        userAgent: req.headers['user-agent'] || '',
        ip: req.ip || '',
      });
      sessionToken = session.sessionId;
      res.cookie(COOKIE_NAME, session.sessionId, getCookieOptions(req));
    } catch (sErr) {
      console.warn('[BioSphere AI Auth] Session creation warning during verify:', sErr.message);
    }

    res.json({
      success: true,
      message: 'Account created and verified successfully!',
      sessionToken,
      user: {
        userId: newUser.userId,
        email: newUser.email,
        fullName: newUser.fullName,
        streakDays: newUser.streakDays,
        roles: newUser.roles,
        preferences: newUser.preferences,
        registrationSequence: newUser.registrationSequence,
        shardNumber: newUser.shardNumber,
        isGuest: false,
      },
    });
  } catch (err) {
    console.error(`[BioSphere AI Auth] Error verifying code:`, err.message);
    const status = err.statusCode || (err.message?.includes('already been registered') ? 409 : 500);
    res.status(status).json({
      success: false,
      ...(err.code ? { errorCode: err.code } : {}),
      error: err.message || 'Failed to complete registration.',
    });
  }
});

/**
 * POST /api/auth/resend-code
 * Resend verification OTP with 60-second cooldown enforcement
 */
authRouter.post('/resend-code', async (req, res) => {
  const { email, type = 'register', otpToken: incomingToken } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, error: 'Email is required.' });
  }

  const normEmail = normalizeEmail(email);

  try {
    const dbRecord = await getVerificationCodeRecord(normEmail, type);
    const record = dbRecord || verifyStatelessOtpToken(incomingToken, normEmail, type);
    if (!record) {
      return res.status(400).json({ success: false, error: 'No active verification session. Please restart registration.' });
    }

    // Enforce 60s cooldown
    const now = Date.now();
    if (now < record.resendCooldownUntil) {
      const remainingSec = Math.ceil((record.resendCooldownUntil - now) / 1000);
      return res.status(429).json({
        success: false,
        error: `Please wait ${remainingSec} seconds before requesting a new code.`,
      });
    }

    // Generate fresh OTP and store updated hash
    const newCode = generateVerificationCode();
    const storedRecord = await storeVerificationCode({
      email: normEmail,
      type,
      code: newCode,
      pendingData: record.pendingData,
      expirationMinutes: 10,
    });
    const nextOtpToken = signStatelessOtpToken(storedRecord);

    const recipientName = record.pendingData?.fullName || 'BioSphere Scholar';

    const mailRes = await sendVerificationEmail({
      toEmail: normEmail,
      recipientName,
      code: newCode,
      type,
    });

    const message = mailRes.devFallback
      ? 'A fresh verification OTP has been dispatched to your server console.'
      : 'A fresh verification OTP has been sent to your email.';

    if (mailRes.devFallback && !isProductionRuntime()) {
      console.log(`\n======================================================`);
      console.log(`[BioSphere AI Auth] RESENT ${type.toUpperCase()} OTP (DEV) for ${normEmail}: [ ${newCode} ]`);
      console.log(`======================================================\n`);
    }

    res.json({
      success: true,
      message,
      ...(nextOtpToken ? { otpToken: nextOtpToken } : {}),
    });
  } catch (err) {
    console.error(`[BioSphere AI Auth] Resend OTP error for ${normEmail}:`, err.message);
    res.status(err.statusCode || 503).json({
      success: false,
      ...(err.code ? { errorCode: err.code } : {}),
      error: err.message || 'Failed to resend verification OTP.',
    });
  }
});

/**
 * POST /api/auth/login
 * Real email and password authentication backed by DynamoDB
 */
authRouter.post('/login', async (req, res) => {
  const email = (req.body.email || req.body.identifier || '').trim();
  const password = req.body.password;
  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email and password are required.' });
  }

  const normEmail = normalizeEmail(email);
  const rateKey = `login_fail:${normEmail}`;
  const rateCheck = await peekRateLimit(rateKey, 5); // 5 failed attempts per 5 mins
  if (!rateCheck.allowed) {
    return res.status(429).json({
      success: false,
      error: `Account temporarily locked due to repeated failed attempts. Please try again in ${rateCheck.retryAfterSeconds} seconds or reset your password.`,
    });
  }

  try {
    const user = await findUserByIdentifier(normEmail);
    if (!user || user.status !== 'active') {
      await checkRateLimit(rateKey, 5, 300000);
      // Check if registration is pending verification
      const pendingCode = await getVerificationCodeRecord(normEmail, 'register');
      if (pendingCode) {
        return res.status(403).json({
          success: false,
          isPendingVerification: true,
          email: pendingCode.email,
          error: 'Registration has not been completed. Please enter the 6-digit verification code sent to your email to activate your account.',
        });
      }

      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.',
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        isPendingVerification: true,
        email: user.email,
        error: 'Email address has not been verified. Please verify your email before logging in.',
      });
    }

    const passwordValid = await comparePassword(password, user.passwordHash);
    if (!passwordValid) {
      await checkRateLimit(rateKey, 5, 300000);
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    // Reset failed login counter on successful authentication
    await clearRateLimit(rateKey);

    // Login successful: create session in DynamoDB
    const session = await createSession({
      userId: user.userId,
      isGuest: false,
      userAgent: req.headers['user-agent'] || '',
      ip: req.ip || '',
    });

    res.cookie(COOKIE_NAME, session.sessionId, getCookieOptions(req));

    res.json({
      success: true,
      message: 'Login successful.',
      sessionToken: session.sessionId,
      user: {
        userId: user.userId,
        email: user.email,
        fullName: user.fullName,
        streakDays: user.streakDays,
        roles: user.roles,
        preferences: user.preferences,
        registrationSequence: user.registrationSequence,
        shardNumber: user.shardNumber,
        isGuest: false,
      },
    });
  } catch (err) {
    console.error(`[BioSphere AI Auth] Login error:`, err.message);
    res.status(500).json({ success: false, error: err.message || 'Authentication error.' });
  }
});

/**
 * POST /api/auth/guest
 * Continue as Guest without registration
 */
authRouter.post('/guest', async (req, res) => {
  const guestId = `guest_${Math.random().toString(36).substring(2, 10)}`;
  let sessionId = generateSessionId();

  try {
    const session = await createSession({
      userId: guestId,
      isGuest: true,
      userAgent: req.headers['user-agent'] || '',
      ip: req.ip || '',
      maxAgeMs: 24 * 60 * 60 * 1000, // 24 hours
    });
    sessionId = session.sessionId;
  } catch (err) {
    // If DynamoDB is restricted, allow guest session to proceed ephemerally
    sessionId = `guest_ephemeral_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
  }

  res.cookie(COOKIE_NAME, sessionId, getCookieOptions(req, 24 * 60 * 60 * 1000));

  res.json({
    success: true,
    message: 'Welcome to BioSphere AI Guest Mode.',
    sessionToken: sessionId,
    user: {
      userId: guestId,
      email: '',
      fullName: 'Guest Explorer',
      streakDays: 1,
      roles: ['guest'],
      preferences: { theme: 'dark', difficultyLevel: 'foundation' },
      isGuest: true,
    },
  });
});

/**
 * POST /api/auth/forgot-password/request-code
 * Send 6-digit password reset OTP via Gmail SMTP
 */
authRouter.post('/forgot-password/request-code', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, error: 'Email address is required.' });
  }

  const normEmail = normalizeEmail(email);
  const rateKey = `reset_req:${normEmail}`;
  const rate = await checkRateLimit(rateKey, 3, 300000); // 3 requests per 5 mins
  if (!rate.allowed) {
    return res.status(429).json({
      success: false,
      error: `Too many password reset requests. Please wait ${rate.retryAfterSeconds} seconds.`,
    });
  }

  try {
    const existingPendingReset = await getVerificationCodeRecord(normEmail, 'password_reset');
    if (existingPendingReset && Date.now() < existingPendingReset.resendCooldownUntil && Date.now() < existingPendingReset.expiresAt) {
      const remainingSec = Math.max(1, Math.ceil((existingPendingReset.resendCooldownUntil - Date.now()) / 1000));
      return res.status(429).json({
        success: false,
        error: `Please wait ${remainingSec} seconds before requesting another password reset code.`,
      });
    }

    const user = await findUserByIdentifier(normEmail);

    // Generic response avoids email enumeration
    let resetOtpToken = null;
    if (user) {
      const code = generateVerificationCode();
      const storedResetRecord = await storeVerificationCode({
        email: normEmail,
        type: 'password_reset',
        code,
        pendingData: { userId: user.userId, email: user.email },
        expirationMinutes: 10,
      });
      resetOtpToken = signStatelessOtpToken(storedResetRecord);

      try {
        const mailRes = await sendVerificationEmail({
          toEmail: user.email,
          recipientName: user.fullName,
          code,
          type: 'password_reset',
        });
        if (mailRes.devFallback && !isProductionRuntime()) {
          console.log(`\n======================================================`);
          console.log(`[BioSphere AI Auth] RESET PASSWORD OTP (DEV) for ${normEmail}: [ ${code} ]`);
          console.log(`======================================================\n`);
        }
      } catch (err) {
        await invalidateVerificationCode(normEmail, 'password_reset');
        console.error(`[BioSphere AI Auth] Password reset OTP delivery error for ${normEmail}:`, err.message);
        return res.status(503).json({
          success: false,
          error: err.message || 'Failed to dispatch password recovery OTP.',
        });
      }
    }

    res.json({
      success: true,
      message: 'If an eligible account exists for this address, a verification code has been sent.',
      normalizedEmail: normEmail,
      ...(resetOtpToken ? { otpToken: resetOtpToken } : {}),
    });
  } catch (err) {
    console.error(`[BioSphere AI Auth] Password reset request error:`, err.message);
    res.status(500).json({ success: false, error: 'Failed to process password reset request.' });
  }
});

/**
 * POST /api/auth/forgot-password/verify-otp
 * Verify reset OTP inline before entering new password
 */
authRouter.post('/forgot-password/verify-otp', async (req, res) => {
  const { email, code, otpToken } = req.body;
  if (!email || !code) {
    return res.status(400).json({ success: false, error: 'Email and 6-digit verification code are required.' });
  }

  const normEmail = normalizeEmail(email);

  try {
    const dbRecord = await getVerificationCodeRecord(normEmail, 'password_reset');
    const record = dbRecord || verifyStatelessOtpToken(otpToken, normEmail, 'password_reset');
    if (!record) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired reset code. Please request a new password recovery OTP.',
      });
    }

    if (Date.now() > record.expiresAt) {
      await invalidateVerificationCode(normEmail, 'password_reset');
      return res.status(400).json({ success: false, error: 'Verification code has expired. Please request a new code.' });
    }

    if (record.attempts >= record.maxAttempts) {
      await invalidateVerificationCode(normEmail, 'password_reset');
      return res.status(429).json({
        success: false,
        error: 'Too many incorrect attempts. For security, please request a new verification code.',
      });
    }

    const submittedHash = hashCode(code.trim(), record.salt);
    if (submittedHash !== record.codeHash) {
      await incrementVerificationAttempts(normEmail, 'password_reset');
      const remaining = record.maxAttempts - (record.attempts + 1);
      return res.status(400).json({
        success: false,
        error: `Invalid verification code. ${remaining} attempt(s) remaining.`,
      });
    }

    // Mark verified
    if (dbRecord) {
      await markVerificationCodeVerified(normEmail, 'password_reset');
    }
    const verifiedOtpToken = signStatelessOtpToken({ ...record, isVerified: true });

    res.json({
      success: true,
      message: 'OTP verified successfully! You may now set your new password.',
      ...(verifiedOtpToken ? { otpToken: verifiedOtpToken } : {}),
    });
  } catch (err) {
    console.error(`[BioSphere AI Auth] Error verifying reset OTP:`, err.message);
    res.status(500).json({ success: false, error: 'Failed to verify reset code.' });
  }
});

/**
 * POST /api/auth/forgot-password/verify-and-reset
 * Verify reset OTP and securely update password in DynamoDB
 */
authRouter.post('/forgot-password/verify-and-reset', async (req, res) => {
  const { email, code, newPassword, confirmNewPassword, otpToken } = req.body;
  if (!email || !newPassword) {
    return res.status(400).json({ success: false, error: 'Email and new password are required.' });
  }

  if (newPassword !== confirmNewPassword) {
    return res.status(400).json({ success: false, error: 'Passwords do not match.' });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({ success: false, error: 'Password must be at least 8 characters long.' });
  }

  const normEmail = normalizeEmail(email);

  try {
    const dbRecord = await getVerificationCodeRecord(normEmail, 'password_reset');
    const record = dbRecord || verifyStatelessOtpToken(otpToken, normEmail, 'password_reset');
    if (!record) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired reset code. Please request a new password reset.',
      });
    }

    if (Date.now() > record.expiresAt) {
      await invalidateVerificationCode(normEmail, 'password_reset');
      return res.status(400).json({ success: false, error: 'Verification code has expired.' });
    }

    if (record.attempts >= record.maxAttempts) {
      await invalidateVerificationCode(normEmail, 'password_reset');
      return res.status(429).json({
        success: false,
        error: 'Too many incorrect attempts. For security, please request a new verification code.',
      });
    }

    const isAlreadyVerified = record.isVerified === true;
    if (!isAlreadyVerified) {
      if (!code) {
        return res.status(400).json({ success: false, error: '6-digit recovery code is required.' });
      }
      const submittedHash = hashCode(code.trim(), record.salt);
      if (submittedHash !== record.codeHash) {
        await incrementVerificationAttempts(normEmail, 'password_reset');
        return res.status(400).json({ success: false, error: 'Invalid verification code.' });
      }
    }

    // Code is verified: update password hash
    const userId = record.pendingData?.userId;
    if (!userId) {
      return res.status(500).json({ success: false, error: 'Password reset session invalid.' });
    }

    const newHash = await hashPassword(newPassword);
    await updateUserPassword(userId, newHash);

    // Invalidate code and revoke all existing sessions
    await invalidateVerificationCode(normEmail, 'password_reset');
    await revokeAllUserSessions(userId);

    res.json({
      success: true,
      message: 'Password reset successfully. Please log in with your new password.',
    });
  } catch (err) {
    console.error(`[BioSphere AI Auth] Error resetting password:`, err.message);
    res.status(500).json({ success: false, error: err.message || 'Failed to reset password.' });
  }
});

/**
 * GET /api/auth/me
 * Return currently authenticated user profile
 */
authRouter.get('/me', async (req, res) => {
  const sessionId = extractSessionId(req);
  if (!sessionId) {
    return res.json({ authenticated: false, user: null });
  }

  if (sessionId.startsWith('guest_ephemeral_')) {
    return res.json({
      authenticated: true,
      isGuest: true,
      user: {
        userId: 'guest_user',
        email: '',
        fullName: 'Guest Explorer',
        roles: ['guest'],
        isGuest: true,
      },
    });
  }

  try {
    const session = await getSession(sessionId);
    if (!session) {
      res.clearCookie(COOKIE_NAME, getClearCookieOptions(req));
      return res.json({ authenticated: false, user: null });
    }

    if (session.isGuest) {
      return res.json({
        authenticated: true,
        isGuest: true,
        user: {
          userId: session.userId,
          email: '',
          fullName: 'Guest Explorer',
          roles: ['guest'],
          isGuest: true,
        },
      });
    }

    const user = await findUserById(session.userId);
    if (!user || user.status !== 'active') {
      await deleteSession(sessionId);
      res.clearCookie(COOKIE_NAME, getClearCookieOptions(req));
      return res.json({ authenticated: false, user: null });
    }

    // Synchronize browser cookie to match currently active session
    res.cookie(COOKIE_NAME, session.sessionId, getCookieOptions(req));

    res.json({
      authenticated: true,
      isGuest: false,
      sessionToken: session.sessionId,
      user: {
        userId: user.userId,
        email: user.email,
        fullName: user.fullName,
        streakDays: user.streakDays,
        roles: user.roles,
        preferences: user.preferences,
        registrationSequence: user.registrationSequence,
        shardNumber: user.shardNumber,
        isGuest: false,
      },
    });
  } catch (err) {
    res.status(500).json({ authenticated: false, user: null, error: err.message });
  }
});

/**
 * POST /api/auth/switch-account
 * Switch active session strictly by verifying an existing saved sessionToken
 */
authRouter.post('/switch-account', async (req, res) => {
  const { sessionToken, email } = req.body || {};
  if (!sessionToken) {
    return res.status(401).json({
      success: false,
      requireLogin: true,
      error: 'A valid saved session token is required to switch accounts. Please log in with your password.',
    });
  }

  try {
    const session = await getSession(sessionToken);
    if (!session || session.isGuest) {
      return res.status(401).json({
        success: false,
        requireLogin: true,
        error: 'Saved session expired or invalid. Please log in with your password.',
      });
    }

    const user = await findUserById(session.userId);
    if (!user || user.status !== 'active') {
      return res.status(401).json({
        success: false,
        requireLogin: true,
        error: 'Account session expired or not found. Please log in with your password.',
      });
    }

    if (email && normalizeEmail(email) !== normalizeEmail(user.email)) {
      return res.status(403).json({
        success: false,
        requireLogin: true,
        error: 'Session token does not match requested account.',
      });
    }

    // Set active session cookie
    res.cookie(COOKIE_NAME, session.sessionId, getCookieOptions(req));

    return res.json({
      success: true,
      message: `Switched account to ${user.fullName || user.email}`,
      sessionToken: session.sessionId,
      user: {
        userId: user.userId,
        email: user.email,
        fullName: user.fullName,
        streakDays: user.streakDays || 1,
        roles: user.roles || ['student'],
        preferences: user.preferences,
        registrationSequence: user.registrationSequence,
        shardNumber: user.shardNumber,
        isGuest: false,
      },
    });
  } catch (err) {
    console.error(`[BioSphere AI Auth] Switch account error:`, err.message);
    res.status(500).json({ success: false, error: 'Failed to switch account.' });
  }
});

/**
 * POST /api/auth/logout
 * Invalidate session
 */
authRouter.post('/logout', async (req, res) => {
  const sessionId = extractSessionId(req);
  if (sessionId && !sessionId.startsWith('guest_ephemeral_')) {
    try {
      await deleteSession(sessionId);
    } catch (err) {
      // Ignore errors on logout
    }
  }
  res.clearCookie(COOKIE_NAME, getClearCookieOptions(req));
  res.json({ success: true, message: 'Logged out successfully.' });
});
