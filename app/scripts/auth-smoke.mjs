// Run only against the local Next server configured with auth-fixture.mjs.
// No production URLs, real users, or real credentials are accepted.
import assert from 'node:assert/strict';
const base = 'http://localhost:3014';
const request = (path, options = {}) => fetch(base + path, { redirect: 'manual', ...options });
async function login(username, password = 'LocalFixture123!', origin = base) {
  const body = new FormData(); body.set('username', username); body.set('password', password);
  return request('/api/auth/login', { method: 'POST', headers: { Origin: origin }, body });
}
const cookie = response => response.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');

assert.equal((await request('/')).status, 307);
assert.equal((await request('/api/auth/session')).status, 401);
assert.equal((await login('alice', 'LocalFixture123!', 'https://invalid.example')).status, 403);
assert.equal((await login('alice', 'wrong-fixture-password')).status, 401);
console.log('PASS: Protected routes, missing sessions, cross-origin login and wrong password.');

const alice = await login('alice'); assert.equal(alice.status, 200);
const aliceCookie = cookie(alice); assert.ok(aliceCookie.includes('auth-token='));
assert.match(alice.headers.get('cache-control'), /no-store/);
const aliceSession = await request('/api/auth/session', { headers: { Cookie: aliceCookie } });
assert.equal((await aliceSession.json()).userId, '11111111-1111-4111-8111-111111111111');
assert.equal((await request('/admin', { headers: { Cookie: aliceCookie } })).status, 200);

const bob = await login('bob'); assert.equal(bob.status, 200);
const bobCookie = cookie(bob);
const bobSession = await request('/api/auth/session', { headers: { Cookie: bobCookie } });
assert.equal((await bobSession.json()).userId, '22222222-2222-4222-8222-222222222222');
assert.equal((await request('/admin', { headers: { Cookie: bobCookie } })).status, 307);
console.log('PASS: Separate server-verified account IDs and owner-only route.');

const logout = await request('/api/auth/logout', { method: 'POST', headers: { Origin: base, Cookie: bobCookie } });
assert.equal(logout.status, 303);
assert.ok(logout.headers.getSetCookie().some(value => /auth-token=;/.test(value) && /Max-Age=0/i.test(value)));
console.log('PASS: Logout clears the authentication cookie.');
console.log('Local fixture smoke checks passed. Real Supabase/SMTP/RLS still require deployment verification.');
