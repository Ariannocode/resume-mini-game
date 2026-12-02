import test from 'node:test';
import assert from 'node:assert/strict';
import { constantTimeEqual, hashPassword, randomHex, verifyPassword } from '../src/auth/crypto.js';
import { signJwt, verifyJwt } from '../src/auth/jwt.js';
import { generateTotpCode, generateTotpSecret, verifyTotpCode } from '../src/auth/totp.js';

test('PBKDF2 password hashing and verification', async () => {
  const salt = randomHex(16);
  const hash = await hashPassword('SuperSecretPass123!', salt);
  assert.equal(hash.length, 64);
  assert.equal(await verifyPassword('SuperSecretPass123!', salt, hash), true);
  assert.equal(await verifyPassword('WrongPass', salt, hash), false);
});

test('constantTimeEqual handles equal and unequal lengths safely', () => {
  assert.equal(constantTimeEqual('abc123', 'abc123'), true);
  assert.equal(constantTimeEqual('abc123', 'abc124'), false);
  assert.equal(constantTimeEqual('abc', 'abcd'), false);
});

test('RFC 6238 TOTP generation and ±1 step window verification', async () => {
  const secret = generateTotpSecret(20);
  const baseMs = 1700000010000;
  const code = await generateTotpCode(secret, baseMs);
  assert.match(code, /^\d{6}$/);

  const sameStep = await verifyTotpCode(secret, code, baseMs, 1);
  assert.equal(sameStep.valid, true);

  const nextStep = await verifyTotpCode(secret, code, baseMs + 30000, 1);
  assert.equal(nextStep.valid, true);

  const expiredStep = await verifyTotpCode(secret, code, baseMs + 90000, 1);
  assert.equal(expiredStep.valid, false);

  const badFormat = await verifyTotpCode(secret, '12ab56', baseMs, 1);
  assert.equal(badFormat.valid, false);
});

test('JWT signing, verification, and tamper rejection', async () => {
  const secret = 'test-jwt-secret-key-at-least-32-chars';
  const token = await signJwt({ type: 'admin_session', sub: 1, username: 'arian' }, secret, 60);
  const verified = await verifyJwt(token, secret);
  assert.equal(verified?.sub, 1);
  assert.equal(verified?.username, 'arian');

  const parts = token.split('.');
  const tampered = `${parts[0]}.${parts[1]}.invalid_sig`;
  assert.equal(await verifyJwt(tampered, secret), null);
});
