import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, call } from './helpers.js';

let srv;
before(async () => { srv = await startTestServer(); });
after(async () => { await srv.close(); });

const user = { email: 'dev@example.com', password: 'password123', name: 'Dev' };
let token;

describe('auth', () => {
  it('health is ok', async () => {
    const r = await call(srv.base, 'GET', '/api/health');
    assert.equal(r.status, 200);
    assert.equal(r.body.status, 'ok');
  });

  it('signs up and does not leak the password hash', async () => {
    const r = await call(srv.base, 'POST', '/api/auth/signup', { body: user });
    assert.equal(r.status, 201);
    assert.ok(r.body.token);
    assert.equal(r.body.user.plan, 'free');
    assert.equal(r.body.user.passwordHash, undefined);
    token = r.body.token;
  });

  it('rejects duplicate signup (409) and bad input (400)', async () => {
    assert.equal((await call(srv.base, 'POST', '/api/auth/signup', { body: user })).status, 409);
    assert.equal((await call(srv.base, 'POST', '/api/auth/signup', { body: { email: 'x', password: '1' } })).status, 400);
  });

  it('logs in, rejects a wrong password', async () => {
    assert.equal((await call(srv.base, 'POST', '/api/auth/login', { body: { email: user.email, password: user.password } })).status, 200);
    assert.equal((await call(srv.base, 'POST', '/api/auth/login', { body: { email: user.email, password: 'wrong-password' } })).status, 401);
  });

  it('/me needs a valid token', async () => {
    assert.equal((await call(srv.base, 'GET', '/api/auth/me')).status, 401);
    const r = await call(srv.base, 'GET', '/api/auth/me', { token });
    assert.equal(r.status, 200);
    assert.equal(r.body.email, user.email);
  });

  it('rejects tokens forged with the old public default secrets', async () => {
    const { default: jwt } = await import('jsonwebtoken');
    for (const k of ['dev-secret-change-me', 'change-me-in-production', 'docker-dev-secret']) {
      const forged = jwt.sign({ id: 'x', email: user.email, role: 'admin', plan: 'enterprise' }, k);
      assert.equal((await call(srv.base, 'GET', '/api/auth/me', { token: forged })).status, 401, k);
    }
  });
});

describe('api keys + dashboard', () => {
  let keyId;
  it('creates a key once, then lists it without the raw secret', async () => {
    const c = await call(srv.base, 'POST', '/api/keys', { token, body: { name: 'ci' } });
    assert.equal(c.status, 201);
    assert.match(c.body.key, /^sk_live_[0-9a-f]{48}$/);
    keyId = c.body.id;
    const l = await call(srv.base, 'GET', '/api/keys', { token });
    assert.equal(l.status, 200);
    assert.equal(l.body.keys.length, 1);
    assert.equal(l.body.keys[0].key, undefined);
    assert.equal(l.body.keys[0].keyHash, undefined);
  });

  it('dashboard counts active keys; revoke updates it', async () => {
    let s = await call(srv.base, 'GET', '/api/dashboard/stats', { token });
    assert.equal(s.body.activeApiKeys, 1);
    assert.equal((await call(srv.base, 'DELETE', `/api/keys/${keyId}`, { token })).status, 200);
    s = await call(srv.base, 'GET', '/api/dashboard/stats', { token });
    assert.equal(s.body.apiKeys, 1);
    assert.equal(s.body.activeApiKeys, 0);
  });

  it("cannot revoke another user's key", async () => {
    const other = await call(srv.base, 'POST', '/api/auth/signup', { body: { email: 'other@example.com', password: 'password123' } });
    const k = await call(srv.base, 'POST', '/api/keys', { token: other.body.token, body: {} });
    assert.equal((await call(srv.base, 'DELETE', `/api/keys/${k.body.id}`, { token })).status, 404);
  });
});

describe('billing without Stripe configured', () => {
  it('checkout returns 503, webhook returns 503', async () => {
    assert.equal((await call(srv.base, 'POST', '/api/billing/checkout', { token, body: { plan: 'pro' } })).status, 503);
    assert.equal((await call(srv.base, 'POST', '/api/billing/webhook', { body: {} })).status, 503);
  });
});
