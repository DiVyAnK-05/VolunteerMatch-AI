import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPasswordAsync,
  verifyPasswordAsync,
  signToken,
  verifyToken,
} from '../server/auth.mjs';
import { createInitialSeedData } from '../server/seed.mjs';

test('async password hashing verifies matching password and rejects wrong password', async () => {
  const hash = await hashPasswordAsync('secure-volunteer-pass');
  assert.ok(hash.includes(':'));
  assert.equal(await verifyPasswordAsync('secure-volunteer-pass', hash), true);
  assert.equal(await verifyPasswordAsync('wrong-password', hash), false);
});

test('JWT signing and verification rejects tampered tokens', () => {
  const token = signToken({ sub: 'vol-1', email: 'test@example.com', role: 'volunteer' });
  const decoded = verifyToken(token);
  assert.equal(decoded?.sub, 'vol-1');
  assert.equal(decoded?.role, 'volunteer');

  const tampered = `${token.slice(0, -1)}${token.endsWith('a') ? 'b' : 'a'}`;
  assert.equal(verifyToken(tampered), null);
  assert.equal(verifyToken('not-a-token'), null);
});

test('seed data uses consistent Delhi NCR profile and verified NGO records', () => {
  const seed = createInitialSeedData();
  assert.ok(seed.volunteerProfile.location.includes('Delhi'));
  assert.ok(seed.ngos.length >= 2);
  assert.ok(seed.opportunities.length >= 3);
  assert.ok(seed.certificates.every(c => Boolean(c.verificationCode)));
});
