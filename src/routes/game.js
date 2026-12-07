import { SITE_CONFIG } from '../../site.config.js';
import { fromBase64Url, randomHex, sha256Hex, signHmacSha256, toBase64Url, verifyHmacSha256 } from '../auth/crypto.js';
import { checkRateLimit, getClientIp, jsonResponse } from '../config/security.js';
import { getLeaderboardPage, getPlayerRank } from '../data/store.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export async function issueGameToken(secret) {
  const payload = {
    nonce: randomHex(12),
    startedAt: Date.now(),
    gameId: SITE_CONFIG.gameId
  };
  const encoded = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const sig = await signHmacSha256(secret, encoded);
  return `${encoded}.${sig}`;
}

export async function verifyGameToken(token, secret, nowMs = Date.now()) {
  if (!token || typeof token !== 'string') return { ok: false, reason: 'Missing game token' };
  const parts = token.split('.');
  if (parts.length !== 2) return { ok: false, reason: 'Malformed game token' };
  const [encoded, sig] = parts;
  const validSig = await verifyHmacSha256(secret, encoded, sig);
  if (!validSig) return { ok: false, reason: 'Invalid game signature' };

  try {
    const payload = JSON.parse(decoder.decode(fromBase64Url(encoded)));
    if (!payload.nonce || typeof payload.startedAt !== 'number') {
      return { ok: false, reason: 'Corrupt token payload' };
    }
    const elapsedMs = nowMs - payload.startedAt;
    if (elapsedMs < 1500) {
      return { ok: false, reason: 'Game session too short' };
    }
    if (elapsedMs > 30 * 60 * 1000) {
      return { ok: false, reason: 'Game session expired' };
    }
    return { ok: true, payload, elapsedSeconds: elapsedMs / 1000 };
  } catch {
    return { ok: false, reason: 'Unreadable token' };
  }
}

export function validateScoreSubmission({ score, wave, threatsBlocked, maxCombo, elapsedSeconds }) {
  if (!Number.isInteger(score) || score < 0 || score > 50000) {
    return 'Score out of valid bounds';
  }
  if (score % 5 !== 0) {
    return 'Invalid score increment';
  }
  const safeElapsed = Math.max(1, Number(elapsedSeconds) || 1);
  const plausibleMax = Math.max(150, Math.ceil(safeElapsed * 85));
  if (score > plausibleMax) {
    return 'Score exceeds plausible rate';
  }
  if (!Number.isInteger(wave) || wave < 1 || wave > 100) {
    return 'Invalid wave count';
  }
  if (!Number.isInteger(threatsBlocked) || threatsBlocked < 0 || threatsBlocked > 5000) {
    return 'Invalid threats count';
  }
  if (!Number.isInteger(maxCombo) || maxCombo < 0 || maxCombo > 500) {
    return 'Invalid combo count';
  }
  return null;
}

export function sanitizePlayerName(rawName, isAnonymous = false) {
  if (isAnonymous) return 'Anonymous';
  const cleaned = String(rawName || '')
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .trim()
    .slice(0, 20);
  return cleaned;
}

function readDeviceCookie(request) {
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(/(?:^|;\s*)bh_did=([A-Za-z0-9_-]{8,64})/);
  return match ? match[1] : '';
}

function sanitizeDeviceId(raw) {
  const val = String(raw || '').trim();
  return /^[A-Za-z0-9_-]{8,64}$/.test(val) ? val : '';
}

async function resolveDeviceIdentity(request, bodyDeviceId, secret) {
  const clientDid = sanitizeDeviceId(bodyDeviceId) || readDeviceCookie(request);
  if (clientDid) {
    const hash = await sha256Hex(`did:${clientDid}:${secret}`);
    return { deviceId: clientDid, deviceHash: hash.slice(0, 32) };
  }
  const ip = getClientIp(request);
  const ua = (request.headers.get('User-Agent') || '').slice(0, 120);
  const hash = await sha256Hex(`ipua:${ip}:${ua}:${secret}`);
  return { deviceId: '', deviceHash: hash.slice(0, 32) };
}

async function findDeviceBestScore(db, deviceHash) {
  return db
    .prepare(
      `SELECT id, player_name, score, created_at FROM scores
       WHERE game_id = ? AND device_hash = ?
       ORDER BY score DESC, id ASC LIMIT 1`
    )
    .bind(SITE_CONFIG.gameId, deviceHash)
    .first();
}

export async function handleGameApi(request, env, pathname) {
  const tokenSecret = env.GAME_TOKEN_SECRET || env.JWT_SECRET;

  if (request.method === 'POST' && pathname === '/api/game/start') {
    if (!tokenSecret) {
      return jsonResponse({ error: 'Game service unavailable' }, 503);
    }
    const ip = getClientIp(request);
    const rl = await checkRateLimit(env.RL_PUBLIC, `gstart:${ip}`);
    if (!rl.success) {
      return jsonResponse({ error: 'Rate limit exceeded' }, 429);
    }
    const gameToken = await issueGameToken(tokenSecret);
    return jsonResponse({ gameToken }, 200);
  }

  if (request.method === 'GET' && pathname === '/api/scores') {
    const url = new URL(request.url);
    const limit = url.searchParams.get('limit') ?? 10;
    const offset = url.searchParams.get('offset') ?? 0;
    const page = await getLeaderboardPage(env, SITE_CONFIG.gameId, { limit, offset });
    return jsonResponse(page, 200, {
      'Cache-Control': 'public, max-age=15'
    });
  }

  if (request.method === 'POST' && pathname === '/api/scores') {
    if (!tokenSecret) {
      return jsonResponse({ error: 'Game service unavailable' }, 503);
    }
    const ip = getClientIp(request);
    const rl = await checkRateLimit(env.RL_PUBLIC, `gscore:${ip}`);
    if (!rl.success) {
      return jsonResponse({ error: 'Too many score submissions' }, 429);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON payload' }, 400);
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse({ error: 'Invalid JSON payload' }, 400);
    }

    const tokenCheck = await verifyGameToken(body.gameToken, tokenSecret);
    if (!tokenCheck.ok) {
      return jsonResponse({ error: tokenCheck.reason }, 403);
    }

    const score = Number(body.score);
    const wave = Number(body.wave ?? 1);
    const threatsBlocked = Number(body.bugsSliced ?? body.threatsBlocked ?? 0);
    const maxCombo = Number(body.maxCombo ?? 0);
    const clientLang = body.lang === 'en' ? 'en' : 'fa';

    const validationErr = validateScoreSubmission({
      score,
      wave,
      threatsBlocked,
      maxCombo,
      elapsedSeconds: tokenCheck.elapsedSeconds
    });
    if (validationErr) {
      return jsonResponse({ error: validationErr }, 400);
    }

    const playerName = sanitizePlayerName(body.playerName, false);
    if (!playerName) {
      return jsonResponse({ error: 'Player name is required', code: 'NAME_REQUIRED' }, 400);
    }

    if (!env.DB) {
      return jsonResponse({ error: 'Database not configured' }, 503);
    }

    const { deviceId, deviceHash } = await resolveDeviceIdentity(request, body.deviceId, tokenSecret);

    // Enforce one participant name & one best score per device
    const existingDevice = await findDeviceBestScore(env.DB, deviceHash);

    if (existingDevice && existingDevice.player_name && existingDevice.player_name.toLowerCase() !== playerName.toLowerCase()) {
      return jsonResponse(
        {
          error: `Device already registered as "${existingDevice.player_name}"`,
          code: 'DEVICE_NAME_LOCKED',
          lockedName: existingDevice.player_name
        },
        409
      );
    }

    // Consume single-use nonce in D1 to prevent replay without touching KV write quota
    try {
      await env.DB.prepare('INSERT INTO game_nonces (nonce) VALUES (?)')
        .bind(tokenCheck.payload.nonce)
        .run();
    } catch {
      return jsonResponse({ error: 'Game session already submitted' }, 409);
    }

    let keptBest = false;
    let bestScore = score;
    let bestCreatedAt = '';
    if (existingDevice) {
      if (score > Number(existingDevice.score || 0)) {
        await env.DB.prepare(
          `UPDATE scores
           SET score = ?, wave_reached = ?, threats_blocked = ?, max_combo = ?, client_lang = ?, created_at = datetime('now')
           WHERE id = ?`
        )
          .bind(score, wave, threatsBlocked, maxCombo, clientLang, existingDevice.id)
          .run();
        const updatedRow = await findDeviceBestScore(env.DB, deviceHash);
        bestCreatedAt = updatedRow?.created_at || '';
      } else {
        keptBest = true;
        bestScore = Number(existingDevice.score || 0);
        bestCreatedAt = existingDevice.created_at || '';
      }
    } else {
      await env.DB.prepare(
        `INSERT INTO scores (game_id, player_name, is_anonymous, score, wave_reached, threats_blocked, max_combo, client_lang, device_hash)
         VALUES (?, ?, 0, ?, ?, ?, ?, ?, ?)`
      )
        .bind(SITE_CONFIG.gameId, playerName, score, wave, threatsBlocked, maxCombo, clientLang, deviceHash)
        .run();
      const insertedRow = await findDeviceBestScore(env.DB, deviceHash);
      bestCreatedAt = insertedRow?.created_at || '';
    }

    const [boardPage, rankInfo] = await Promise.all([
      getLeaderboardPage(env, SITE_CONFIG.gameId, { limit: 25, offset: 0 }),
      getPlayerRank(env, SITE_CONFIG.gameId, bestScore, bestCreatedAt)
    ]);
    const scores = boardPage.scores.slice(0, 10);
    const afterTopTen = boardPage.scores.slice(10, 25);
    const totalPlayers = rankInfo.totalPlayers || boardPage.total;
    const hasMore = totalPlayers > 25;
    const headers = {};
    if (deviceId) {
      const isHttps = new URL(request.url).protocol === 'https:';
      headers['Set-Cookie'] = `bh_did=${deviceId}; Path=/; Max-Age=31536000; SameSite=Lax${isHttps ? '; Secure' : ''}`;
    }
    return jsonResponse(
      {
        ok: true,
        playerName,
        score,
        bestScore,
        keptBest,
        playerRank: rankInfo.rank,
        totalPlayers,
        scores,
        afterTopTen,
        hasMore
      },
      keptBest ? 200 : 201,
      headers
    );
  }

  return null;
}
