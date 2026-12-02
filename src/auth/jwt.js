import { fromBase64Url, signHmacSha256, toBase64Url, verifyHmacSha256 } from './crypto.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export async function signJwt(payload, secret, ttlSeconds = 7200) {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'HS256', typ: 'JWT' };
  const body = { ...payload, iat: now, exp: now + ttlSeconds };
  const encodedHeader = toBase64Url(encoder.encode(JSON.stringify(header)));
  const encodedBody = toBase64Url(encoder.encode(JSON.stringify(body)));
  const unsigned = `${encodedHeader}.${encodedBody}`;
  const sig = await signHmacSha256(secret, unsigned);
  return `${unsigned}.${sig}`;
}

export async function verifyJwt(token, secret) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [encodedHeader, encodedBody, sig] = parts;
  const valid = await verifyHmacSha256(secret, `${encodedHeader}.${encodedBody}`, sig);
  if (!valid) return null;

  try {
    const payload = JSON.parse(decoder.decode(fromBase64Url(encodedBody)));
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || payload.exp <= now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function buildSessionCookie(name, value, maxAgeSeconds, isHttps = true) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${maxAgeSeconds}`
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}
