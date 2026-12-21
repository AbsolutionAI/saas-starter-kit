import './env.js';

const KNOWN_PLACEHOLDERS = new Set(['', 'change-me-in-production', 'dev-secret-change-me', 'docker-dev-secret']);
const DEV_FALLBACK_SECRET = 'insecure-dev-only-secret';

export function resolveJwtSecret(env = process.env) {
  const secret = env.JWT_SECRET ?? '';
  const weak = KNOWN_PLACEHOLDERS.has(secret) || secret.length < 32;
  if (!weak) return secret;
  if (env.NODE_ENV === 'production') {
    throw new Error(
      'JWT_SECRET is missing, a placeholder, or shorter than 32 characters. ' +
        'Refusing to start with NODE_ENV=production. Generate one with: ' +
        "node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\""
    );
  }
  if (env.NODE_ENV !== 'test') {
    console.warn('[config] WARNING: JWT_SECRET is missing or weak; tokens are NOT secure. Set 32+ random characters in .env before deploying.');
  }
  return secret && !KNOWN_PLACEHOLDERS.has(secret) ? secret : DEV_FALLBACK_SECRET;
}

// Stripe is test mode only in this starter kit: live-mode secret/restricted keys
// are refused at startup so a deploy can never charge real cards by accident.
const LIVE_STRIPE_KEY = /^(sk|rk)_live_/;

export function resolveStripeSecret(env = process.env) {
  const key = (env.STRIPE_SECRET_KEY || '').trim();
  // .env.example ships placeholders (sk_test_xxx, sk_test_...); treat them as "not configured"
  // so billing answers 503 instead of calling Stripe with an invalid key.
  if (!key || /^[sr]k_test_(x+|\.+)$/.test(key)) return '';
  if (LIVE_STRIPE_KEY.test(key)) {
    throw new Error(
      'STRIPE_SECRET_KEY is a live-mode key. This starter kit runs Stripe in test mode only; ' +
        'use a test-mode key (sk_test_...).'
    );
  }
  return key;
}

export const config = {
  port: Number(process.env.PORT || 4000),
  jwtSecret: resolveJwtSecret(),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  stripeSecret: resolveStripeSecret(),
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  prices: {
    pro: process.env.STRIPE_PRICE_PRO || '',
    enterprise: process.env.STRIPE_PRICE_ENTERPRISE || '',
  },
};
