// Central place for every setting. Values come from environment variables
// so nothing secret is ever hard-coded. See docs/Setup/Environment Variables.md
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// On Cloudflare (session 79) there is no file path; DATA_DIR and CLIENT_DIST are set instead.
const here = import.meta.url?.startsWith('file:') ? path.dirname(fileURLToPath(import.meta.url)) : '/server/src';
const serverRoot = path.resolve(here, '..');

const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';
// The Cloudflare test site (session 80): built as "production" by wrangler,
// but allowed console email and on-screen sign-up codes. Never set this on a
// real site.
const testSite = process.env.TEST_SITE === '1';

if (isProd && !testSite && !process.env.SECRET_PEPPER) {
  throw new Error('SECRET_PEPPER must be set in production');
}

const dataDir = process.env.DATA_DIR || path.join(serverRoot, 'data');

// How email leaves the server: 'console' (print it, dev only), 'smtp'
// (any provider: Gmail, Resend, Postmark, SES, Mailgun...) or 'resend'
// (Resend's HTTP API). See docs/Features/Email Sending.md
// Tests always use 'memory' so a real .env can never make tests send email.
const mailTransport = isTest ? 'memory' : process.env.MAIL_TRANSPORT || 'console';
if (isProd && !testSite && ['console', 'memory'].includes(mailTransport)) {
  throw new Error('In production set MAIL_TRANSPORT to smtp or resend so emails are really sent');
}

// How text messages leave the server (session 102, ADR-082): 'console'
// (print it), 'twilio', and 'memory' in tests. Unlike email, a real site
// may start without an SMS provider: phone codes are then turned off and
// casual sellers use the ID check instead.
const smsTransport = isTest ? 'memory' : process.env.SMS_TRANSPORT || 'console';

export const config = {
  isProd,
  testSite,
  // Sign-up and reset codes shown on screen: development and the test site only.
  showDevCodes: (!isProd || testSite) && ['console', 'memory'].includes(mailTransport),
  isTest,
  sms: {
    transport: smsTransport,
    // Phone codes work in development, tests, the test site, or with a real provider.
    enabled: !isProd || testSite || !['console', 'memory'].includes(smsTransport),
    // The code shown on screen, like the email codes: never on a real site.
    showDevCodes: (!isProd || testSite) && ['console', 'memory'].includes(smsTransport),
    twilio: { sid: process.env.TWILIO_ACCOUNT_SID, token: process.env.TWILIO_AUTH_TOKEN, from: process.env.TWILIO_FROM },
  },
  port: Number(process.env.PORT || 4000),
  // How many proxies sit in front of the app (Render/Railway/Fly/nginx: 1).
  // Needed so rate limits see each visitor's real IP. Leave 0 when the app
  // is reached directly (local development).
  trustProxy: /^\d+$/.test(process.env.TRUST_PROXY || '') ? Number(process.env.TRUST_PROXY) : (process.env.TRUST_PROXY || 0),
  dataDir,
  dbFile: process.env.DB_FILE || path.join(dataDir, 'unc.sqlite'),
  uploadDir: path.join(dataDir, 'uploads'),
  // The built website. CLIENT_DIST lets tests point at a small stand-in.
  clientDist: process.env.CLIENT_DIST || path.resolve(serverRoot, '..', 'client', 'dist'),
  // Pepper is mixed into hashes of ID numbers so a leaked DB alone can't be
  // brute-forced back into ID numbers.
  pepper: process.env.SECRET_PEPPER || 'dev-only-pepper-change-me',
  sessionDays: 14,
  // The company behind Unc (session 107): shown in the footer and on the
  // legal pages. Set these once the CR is issued; when empty the site says
  // so instead of showing made-up details.
  business: {
    name: process.env.BUSINESS_NAME || null,
    cr: process.env.BUSINESS_CR || null,
    address: process.env.BUSINESS_ADDRESS || null,
    email: process.env.BUSINESS_EMAIL || null,
  },
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@unc.local').toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || 'ChangeMe123!',
  kycProvider: process.env.KYC_PROVIDER || 'manual',
  // Session 102: businesses are NOT charged for ads until this is '1' (a
  // free launch period; the honest review, point 3). The billing code
  // stays ready.
  chargeBusinesses: process.env.CHARGE_BUSINESSES === '1',
  // Payment cards (session 40): 'test' (showcase, no money moves) or 'tap'.
  paymentProvider: process.env.PAYMENT_PROVIDER || 'test',
  minAge: 18,
  // Public address of the website, used to build links inside emails.
  appUrl: (process.env.APP_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  resetTokenMinutes: 30,
  mail: {
    transport: mailTransport,
    from: process.env.MAIL_FROM || 'Unc <no-reply@unc.local>',
    smtp: {
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      // true = TLS from the first byte (port 465); false = STARTTLS upgrade (port 587)
      secure: process.env.SMTP_SECURE === 'true',
      user: process.env.SMTP_USER,
      // Google displays App Passwords in groups ("abcd efgh ijkl mnop");
      // remove the spaces so pasting it as shown still works.
      pass: process.env.SMTP_HOST === 'smtp.gmail.com'
        ? process.env.SMTP_PASS?.replace(/\s+/g, '')
        : process.env.SMTP_PASS,
    },
    resendApiKey: process.env.RESEND_API_KEY,
  },
  maxUploadBytes: 5 * 1024 * 1024,
  // Web Push (phone notifications). Keys are generated automatically when
  // these are empty; see docs/Features/Push Notifications.md. Apple only
  // accepts a real contact: an https:// address or mailto: with a real email.
  push: {
    publicKey: process.env.VAPID_PUBLIC_KEY,
    privateKey: process.env.VAPID_PRIVATE_KEY,
    subject: process.env.VAPID_SUBJECT
      || (/^https:\/\//.test(process.env.APP_URL || '') ? process.env.APP_URL.replace(/\/+$/, '') : 'mailto:admin@unc.local'),
  },
};
