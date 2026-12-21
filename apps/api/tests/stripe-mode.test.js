import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
const { resolveStripeSecret } = await import('../src/config.js');

describe('Stripe test-mode guard', () => {
  it('accepts an empty key (billing returns 503 until configured)', () => {
    assert.equal(resolveStripeSecret({}), '');
  });
  for (const ph of ['sk_test_xxx', 'sk_test_...', '  ']) {
    it('treats .env.example placeholder ' + JSON.stringify(ph) + ' as not configured', () => {
      assert.equal(resolveStripeSecret({ STRIPE_SECRET_KEY: ph }), '');
    });
  }
  it('accepts test-mode keys', () => {
    assert.equal(resolveStripeSecret({ STRIPE_SECRET_KEY: 'sk_test_example' }), 'sk_test_example');
    assert.equal(resolveStripeSecret({ STRIPE_SECRET_KEY: 'rk_test_example' }), 'rk_test_example');
  });
  for (const live of ['sk_live_example', 'rk_live_example']) {
    it('refuses live-mode key prefix ' + live.slice(0, 8), () => {
      assert.throws(() => resolveStripeSecret({ STRIPE_SECRET_KEY: live }), /test mode only/);
    });
  }
});
