import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
const { resolveJwtSecret } = await import('../src/config.js');

describe('JWT secret resolution', () => {
  it('accepts a strong secret', () => {
    const s = 'a'.repeat(40);
    assert.equal(resolveJwtSecret({ JWT_SECRET: s, NODE_ENV: 'production' }), s);
  });
  for (const bad of [undefined, '', 'change-me-in-production', 'dev-secret-change-me', 'docker-dev-secret', 'short']) {
    it(`refuses production start with JWT_SECRET=${JSON.stringify(bad)}`, () => {
      assert.throws(() => resolveJwtSecret({ JWT_SECRET: bad, NODE_ENV: 'production' }), /JWT_SECRET/);
    });
  }
  it('never falls back to a published placeholder in dev', () => {
    assert.ok(!['change-me-in-production', 'dev-secret-change-me'].includes(resolveJwtSecret({ JWT_SECRET: 'change-me-in-production', NODE_ENV: 'development' })));
  });
});
