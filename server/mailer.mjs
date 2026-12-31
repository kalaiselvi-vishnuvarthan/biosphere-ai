/**
 * BioSphere AI — Gmail OTP Email Service
 *
 * Supports three delivery transports so email verification works reliably across
 * localhost, Vercel Serverless Functions, and Render Free/Paid Web Services:
 *
 * 1. Gmail API over HTTPS (Port 443) via OAuth 2.0 (`GMAIL_OAUTH_CLIENT_ID`,
 *    `GMAIL_OAUTH_CLIENT_SECRET`, `GMAIL_OAUTH_REFRESH_TOKEN`, `GMAIL_USER`).
 *    Recommended for Render Free Web Services where outbound SMTP ports are blocked.
 *
 * 2. Signed HTTPS Mail Relay (`MAIL_RELAY_URL` + `MAIL_RELAY_SECRET` / `AUTH_HMAC_SECRET`)
 *    over Port 443 to Vercel `/api/auth/internal-mail-relay` when using Gmail App Password.
 *
 * 3. Direct Gmail SMTP (`smtp.gmail.com:465`) using `GMAIL_USER` + `GMAIL_APP_PASSWORD`
 *    for localhost, Vercel Serverless Functions, and paid Render services.
 */

import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { cleanEnvValue, isPlaceholderValue, isProductionRuntime } from './envConfig.mjs';
import { signMailRelayPayload } from './authService.mjs';

dotenv.config();

let cachedTransporter = null;
let lastUsedSignature = '';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getGmailCredentials() {
  const user = cleanEnvValue(process.env.GMAIL_USER || process.env.GMAIL_SENDER_ADDRESS || '');
  const rawPass = cleanEnvValue(process.env.GMAIL_APP_PASSWORD || '');
  const pass = rawPass.replace(/\s+/g, '');
  if (isPlaceholderValue(user) || isPlaceholderValue(pass)) {
    return { user: '', pass: '', hasPlaceholder: Boolean(user || rawPass) };
  }
  return { user, pass, hasPlaceholder: false };
}

export function getGmailOAuthCredentials() {
  const user = cleanEnvValue(process.env.GMAIL_USER || process.env.GMAIL_SENDER_ADDRESS || '');
  const clientId = cleanEnvValue(process.env.GMAIL_OAUTH_CLIENT_ID || '');
  const clientSecret = cleanEnvValue(process.env.GMAIL_OAUTH_CLIENT_SECRET || '');
  const refreshToken = cleanEnvValue(process.env.GMAIL_OAUTH_REFRESH_TOKEN || '');

  if (
    isPlaceholderValue(user) ||
    isPlaceholderValue(clientId) ||
    isPlaceholderValue(clientSecret) ||
    isPlaceholderValue(refreshToken)
  ) {
    return { configured: false, user: '', clientId: '', clientSecret: '', refreshToken: '' };
  }

  return { configured: true, user, clientId, clientSecret, refreshToken };
}

export function getMailRelayConfig() {
  const relayUrl = cleanEnvValue(process.env.MAIL_RELAY_URL || '');
  if (!relayUrl || isPlaceholderValue(relayUrl) || !/^https?:\/\//i.test(relayUrl)) {
    return { configured: false, url: '' };
  }
  return { configured: true, url: relayUrl };
}

export function isGmailConfigured() {
  const { user, pass } = getGmailCredentials();
  const oauth = getGmailOAuthCredentials();
  const relay = getMailRelayConfig();
  return Boolean((user && pass) || oauth.configured || relay.configured);
}

export function getTransporter() {
  const { user, pass } = getGmailCredentials();
  if (!user || !pass) {
    cachedTransporter = null;
    lastUsedSignature = '';
    return null;
  }

  const signature = `${user}:${pass}`;
  if (cachedTransporter && lastUsedSignature === signature) {
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  lastUsedSignature = signature;
  return cachedTransporter;
}

async function fetchGmailOAuthAccessToken(oauth) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: oauth.clientId,
      client_secret: oauth.clientSecret,
      refresh_token: oauth.refreshToken,
      grant_type: 'refresh_token',
    }),
    signal: AbortSignal.timeout(10000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || data.error || `OAuth token request failed (HTTP ${res.status})`);
  }
  return data.access_token;
}

function buildMimeMessage({ fromUser, toEmail, subject, plainText, html }) {
  const boundary = `biosphere_${Date.now().toString(36)}`;
  const lines = [
    `From: "BioSphere AI" <${fromUser}>`,
    `To: ${toEmail}`,
    `Subject: =?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(plainText, 'utf8').toString('base64'),
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(html, 'utf8').toString('base64'),
    '',
    `--${boundary}--`,
  ];
  return Buffer.from(lines.join('\r\n'), 'utf8').toString('base64url');
}

export async function verifyMailConnection() {
  const oauth = getGmailOAuthCredentials();
  if (oauth.configured) {
    try {
      await fetchGmailOAuthAccessToken(oauth);
      return {
        configured: true,
        transport: 'gmail_oauth2_https',
        status: 'VERIFIED',
        sender: oauth.user,
        message: `Gmail OAuth 2.0 HTTPS API verified for ${oauth.user}.`,
      };
    } catch (err) {
      return {
        configured: true,
        transport: 'gmail_oauth2_https',
        status: 'FAILED',
        sender: oauth.user,
        error: `Gmail OAuth 2.0 verification failed: ${err.message}`,
      };
    }
  }

  const relay = getMailRelayConfig();
  if (relay.configured) {
    return {
      configured: true,
      transport: 'vercel_https_relay',
      status: 'CONFIGURED',
      sender: getGmailCredentials().user || 'relay-configured',
      message: 'HTTPS OTP mail relay configured over port 443.',
    };
  }

  const { user, pass, hasPlaceholder } = getGmailCredentials();
  if (!user || !pass) {
    return {
      configured: false,
      transport: 'unconfigured',
      status: 'NOT_CONFIGURED',
      error: hasPlaceholder
        ? 'Gmail credentials (GMAIL_USER / GMAIL_APP_PASSWORD) still contain placeholder values. Set real credentials or Gmail OAuth 2.0 over HTTPS.'
        : 'Gmail credentials (GMAIL_USER and GMAIL_APP_PASSWORD or GMAIL_OAUTH_*) are not configured in the backend environment.',
    };
  }

  const transporter = getTransporter();
  try {
    await transporter.verify();
    return {
      configured: true,
      transport: 'gmail_smtp',
      status: 'VERIFIED',
      sender: user,
      message: `Successfully authenticated with smtp.gmail.com as ${user}.`,
    };
  } catch (err) {
    const safeError = err.message || 'Unknown SMTP error';
    const isRender = Boolean(process.env.RENDER || process.env.RENDER_SERVICE_ID);
    const hint = isRender && /timeout|timed out|ETIMEDOUT|ECONNREFUSED|ENETUNREACH/i.test(safeError)
      ? ' Render Free Web Services block outbound SMTP ports 25/465/587; configure Gmail OAuth 2.0 over HTTPS (GMAIL_OAUTH_*) or MAIL_RELAY_URL over port 443, or upgrade to a paid Render plan.'
      : '';
    return {
      configured: true,
      transport: 'gmail_smtp',
      status: 'FAILED',
      sender: user,
      error: `Gmail SMTP authentication failed: ${safeError}.${hint}`,
    };
  }
}

function buildEmailTemplate({ recipientName, code, type }) {
  const isRegister = type === 'register';
  const subject = isRegister
    ? 'BioSphere AI — Your Email Verification Code'
    : 'BioSphere AI — Password Reset Code';

  const name = (recipientName || 'BioSphere Scholar').trim();
  const safeHtmlName = escapeHtml(name);

  const plainText = [
    'BioSphere AI',
    '',
    `Hello ${name},`,
    '',
    'Your verification code is:',
    '',
    `${code}`,
    '',
    'Enter this code in BioSphere AI to continue. It expires in 10 minutes.',
    '',
    'If you did not request this code, please ignore this email.',
    '',
    'BioSphere AI Team',
  ].join('\n');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 24px; background-color: #070a12; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f1f5f9;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 520px; background-color: #0c1222; border: 1px solid #0891b2; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(6, 182, 212, 0.15);">
          <tr>
            <td style="padding: 24px 32px; background: linear-gradient(135deg, #083344 0%, #0c1222 100%); border-bottom: 1px solid #1e293b;">
              <div style="font-size: 24px; font-weight: 800; color: #38bdf8; letter-spacing: -0.5px;">
                BioSphere <span style="color: #22d3ee;">AI</span>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding: 32px 32px 24px 32px;">
              <p style="font-size: 16px; font-weight: 700; color: #ffffff; margin: 0 0 16px 0;">
                Hello ${safeHtmlName},
              </p>
              <p style="font-size: 14px; color: #cbd5e1; margin: 0 0 16px 0; line-height: 1.5;">
                Your verification code is:
              </p>
              <div style="background-color: #020617; border: 1px solid #06b6d4; border-radius: 12px; padding: 18px; text-align: center; margin: 0 0 20px 0;">
                <div style="font-size: 36px; font-weight: 900; letter-spacing: 10px; color: #22d3ee; font-family: 'Courier New', Courier, monospace;">
                  ${code}
                </div>
              </div>
              <p style="font-size: 13px; color: #94a3b8; line-height: 1.6; margin: 0 0 16px 0;">
                Enter this code in BioSphere AI to continue. It expires in 10 minutes.
              </p>
              <p style="font-size: 12px; color: #64748b; line-height: 1.5; margin: 0 0 24px 0;">
                If you did not request this code, please ignore this email.
              </p>
              <div style="font-size: 13px; font-weight: 600; color: #38bdf8; border-top: 1px solid #1e293b; padding-top: 16px;">
                BioSphere AI Team
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, plainText, html };
}

/**
 * Send email directly via Gmail SMTP (bypassing relay routing).
 */
export async function sendViaDirectSmtp({ toEmail, recipientName, code, type = 'register' }) {
  const { user } = getGmailCredentials();
  const transporter = getTransporter();
  if (!transporter) {
    throw new Error('GMAIL_USER and GMAIL_APP_PASSWORD are not configured for SMTP delivery.');
  }
  const { subject, plainText, html } = buildEmailTemplate({ recipientName, code, type });
  const info = await transporter.sendMail({
    from: `"BioSphere AI" <${user}>`,
    to: toEmail,
    subject,
    text: plainText,
    html,
  });
  return {
    success: true,
    transport: 'gmail_smtp',
    messageId: info.messageId,
    accepted: info.accepted,
    recipient: toEmail,
  };
}

/**
 * Dispatch real verification email across available transports (OAuth2 HTTPS -> HTTPS Relay -> SMTP).
 */
export async function sendVerificationEmail({ toEmail, recipientName, code, type = 'register' }) {
  const { subject, plainText, html } = buildEmailTemplate({ recipientName, code, type });

  // 1. Prefer Gmail API with OAuth 2.0 over HTTPS (port 443; works on Render Free tier)
  const oauth = getGmailOAuthCredentials();
  if (oauth.configured) {
    try {
      const accessToken = await fetchGmailOAuthAccessToken(oauth);
      const raw = buildMimeMessage({
        fromUser: oauth.user,
        toEmail,
        subject,
        plainText,
        html,
      });
      const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raw }),
        signal: AbortSignal.timeout(12000),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || `Gmail API HTTP ${res.status}`);
      }
      return {
        success: true,
        transport: 'gmail_oauth2_https',
        messageId: data.id || `gmail_api_${Date.now()}`,
        recipient: toEmail,
      };
    } catch (err) {
      throw new Error(`Gmail OAuth 2.0 delivery failed: ${err.message}`);
    }
  }

  // 2. HTTPS Mail Relay (e.g., Render Free -> Vercel SMTP over HTTPS port 443)
  const relay = getMailRelayConfig();
  if (relay.configured) {
    try {
      const payloadStr = JSON.stringify({ toEmail, recipientName, code, type, ts: Date.now() });
      const sig = signMailRelayPayload(payloadStr);
      const res = await fetch(relay.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-biosphere-mail-signature': sig,
        },
        body: payloadStr,
        signal: AbortSignal.timeout(15000),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || `Mail relay returned HTTP ${res.status}`);
      }
      return {
        success: true,
        transport: 'vercel_https_relay',
        messageId: data.messageId || `relay_${Date.now()}`,
        recipient: toEmail,
      };
    } catch (err) {
      throw new Error(`OTP HTTPS mail relay failed: ${err.message}`);
    }
  }

  // 3. Direct Gmail SMTP (App Password)
  const transporter = getTransporter();
  if (!transporter) {
    if (isProductionRuntime()) {
      throw new Error(
        'Email OTP delivery is not configured on the live server. Set real GMAIL_USER and GMAIL_APP_PASSWORD values (or GMAIL_OAUTH_* / MAIL_RELAY_URL) in your deployment Environment Variables.'
      );
    }
    console.log(`\n======================================================`);
    console.log(`[BioSphere AI Mailer] DEV / LOCAL FALLBACK ACTIVE`);
    console.log(`[BioSphere AI Mailer] Recipient: ${toEmail} (${recipientName})`);
    console.log(`[BioSphere AI Mailer] Purpose:   ${type.toUpperCase()}`);
    console.log(`[BioSphere AI Mailer] 6-DIGIT VERIFICATION CODE: [ ${code} ]`);
    console.log(`[BioSphere AI Mailer] (Set GMAIL_USER and GMAIL_APP_PASSWORD in .env for real Gmail delivery)`);
    console.log(`======================================================\n`);
    return {
      success: true,
      devFallback: true,
      recipient: toEmail,
      messageId: `dev_${Date.now()}`,
    };
  }

  try {
    return await sendViaDirectSmtp({ toEmail, recipientName, code, type });
  } catch (err) {
    const isRender = Boolean(process.env.RENDER || process.env.RENDER_SERVICE_ID);
    const hint = isRender && /timeout|timed out|ETIMEDOUT|ECONNREFUSED|ENETUNREACH/i.test(err.message)
      ? ' Note: Render Free tier blocks outbound SMTP ports 25/465/587; use GMAIL_OAUTH_* or MAIL_RELAY_URL over HTTPS.'
      : '';
    throw new Error(`Gmail SMTP delivery failed: ${err.message}.${hint}`);
  }
}
