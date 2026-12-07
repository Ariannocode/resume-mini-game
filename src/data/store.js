import { SITE_CONFIG } from '../../site.config.js';

const SNAPSHOT_KEY = 'portfolio_snapshot_v2';

function getFallbackLanguages() {
  return (SITE_CONFIG.fallbackLanguages || []).map((lang) => ({ ...lang }));
}

async function fetchLanguagesSafe(db) {
  try {
    const res = await db.prepare('SELECT * FROM languages ORDER BY sort_order ASC, id ASC').all();
    if (Array.isArray(res?.results)) {
      return res.results;
    }
  } catch {
    // Fall back to default languages if table is not yet migrated
  }
  return getFallbackLanguages();
}

export async function getPortfolioData(env) {
  if (env.CONTENT_KV) {
    try {
      const cached = await env.CONTENT_KV.get(SNAPSHOT_KEY, 'json');
      if (cached && cached.profile && Array.isArray(cached.languages)) {
        return cached;
      }
    } catch {
      // Fall through to D1
    }
  }

  let profile = { ...SITE_CONFIG.fallbackProfile };
  let resume = [];
  let projects = [];
  let links = [];
  let languages = getFallbackLanguages();

  if (env.DB) {
    try {
      const [profileRes, resumeRes, projectsRes, linksRes, fetchedLanguages] = await Promise.all([
        env.DB.prepare('SELECT * FROM site_profile WHERE id = 1').first(),
        env.DB.prepare('SELECT * FROM resume ORDER BY sort_order ASC, id ASC').all(),
        env.DB.prepare('SELECT * FROM projects ORDER BY sort_order ASC, id ASC').all(),
        env.DB.prepare('SELECT * FROM links WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC').all(),
        fetchLanguagesSafe(env.DB)
      ]);

      if (profileRes) profile = profileRes;
      if (resumeRes?.results) resume = resumeRes.results;
      if (projectsRes?.results) {
        projects = projectsRes.results.map((p) => ({
          ...p,
          tech_stack_list: safeParseArray(p.tech_stack)
        }));
      }
      if (linksRes?.results) links = linksRes.results;
      languages = fetchedLanguages;

      const snapshot = { profile, resume, projects, links, languages };
      if (env.CONTENT_KV) {
        await env.CONTENT_KV.put(SNAPSHOT_KEY, JSON.stringify(snapshot), { expirationTtl: 3600 });
      }
      return snapshot;
    } catch {
      // Return fallback snapshot if DB not yet migrated
    }
  }

  return { profile, resume, projects, links, languages };
}

export async function invalidatePortfolioCache(env) {
  if (!env.CONTENT_KV) return;
  try {
    await env.CONTENT_KV.delete(SNAPSHOT_KEY);
  } catch {
    // Ignore cache delete failure
  }
}

export async function getTopScores(env, gameId = SITE_CONFIG.gameId, limit = 10) {
  if (!env.DB) return [];
  try {
    const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 25);
    const res = await env.DB.prepare(
      `SELECT id, player_name, is_anonymous, score, wave_reached, threats_blocked, max_combo, client_lang, created_at
       FROM scores
       WHERE game_id = ?
       ORDER BY score DESC, created_at DESC
       LIMIT ?`
    )
      .bind(gameId, safeLimit)
      .all();
    return res?.results || [];
  } catch {
    return [];
  }
}

export async function getLeaderboardPage(env, gameId = SITE_CONFIG.gameId, { limit = 10, offset = 0 } = {}) {
  const parsedLimit = Number(limit);
  const safeLimit = Math.min(Math.max(Number.isFinite(parsedLimit) && parsedLimit !== 0 ? Math.trunc(parsedLimit) : 10, 1), 25);
  const parsedOffset = Number(offset);
  const safeOffset = Math.min(Math.max(Number.isFinite(parsedOffset) ? Math.trunc(parsedOffset) : 0, 0), 500);

  if (!env.DB) {
    return { scores: [], total: 0, limit: safeLimit, offset: safeOffset, hasMore: false };
  }

  try {
    const [rowsRes, countRow] = await Promise.all([
      env.DB.prepare(
        `SELECT id, player_name, is_anonymous, score, wave_reached, threats_blocked, max_combo, client_lang, created_at
         FROM scores
         WHERE game_id = ?
         ORDER BY score DESC, created_at DESC
         LIMIT ? OFFSET ?`
      )
        .bind(gameId, safeLimit, safeOffset)
        .all(),
      env.DB.prepare('SELECT COUNT(*) AS total FROM scores WHERE game_id = ?')
        .bind(gameId)
        .first()
    ]);

    const scores = rowsRes?.results || [];
    const total = Number(countRow?.total || 0);
    return {
      scores,
      total,
      limit: safeLimit,
      offset: safeOffset,
      hasMore: safeOffset + scores.length < total
    };
  } catch {
    return { scores: [], total: 0, limit: safeLimit, offset: safeOffset, hasMore: false };
  }
}

export async function getPlayerRank(env, gameId = SITE_CONFIG.gameId, bestScore = 0, createdAt = '') {
  if (!env.DB) return { rank: 1, totalPlayers: 0 };
  try {
    const safeScore = Number(bestScore) || 0;
    const safeCreatedAt = String(createdAt || '');
    const [aheadRow, countRow] = await Promise.all([
      env.DB.prepare(
        `SELECT COUNT(*) AS ahead
         FROM scores
         WHERE game_id = ?
           AND (score > ? OR (score = ? AND created_at > ?))`
      )
        .bind(gameId, safeScore, safeScore, safeCreatedAt)
        .first(),
      env.DB.prepare('SELECT COUNT(*) AS total FROM scores WHERE game_id = ?')
        .bind(gameId)
        .first()
    ]);
    const ahead = Number(aheadRow?.ahead || 0);
    const totalPlayers = Number(countRow?.total || 0);
    const rank = totalPlayers > 0 ? Math.min(ahead + 1, totalPlayers) : 1;
    return { rank, totalPlayers };
  } catch {
    return { rank: 1, totalPlayers: 0 };
  }
}

export async function getAdminScores(env, gameId = SITE_CONFIG.gameId, { limit = 200, offset = 0, search = '' } = {}) {
  if (!env.DB) return { scores: [], total: 0, limit: 200, offset: 0 };
  const safeLimit = Math.min(Math.max(Number(limit) || 200, 1), 500);
  const safeOffset = Math.max(Number(offset) || 0, 0);
  const q = String(search || '').trim();
  try {
    if (q) {
      const pattern = `%${q}%`;
      const [rowsRes, countRow] = await Promise.all([
        env.DB.prepare(
          `SELECT id, player_name, is_anonymous, score, wave_reached, threats_blocked, max_combo, client_lang, device_hash, created_at
           FROM scores
           WHERE game_id = ? AND player_name LIKE ?
           ORDER BY score DESC, created_at DESC
           LIMIT ? OFFSET ?`
        )
          .bind(gameId, pattern, safeLimit, safeOffset)
          .all(),
        env.DB.prepare('SELECT COUNT(*) AS total FROM scores WHERE game_id = ? AND player_name LIKE ?')
          .bind(gameId, pattern)
          .first()
      ]);
      return {
        scores: rowsRes?.results || [],
        total: Number(countRow?.total || 0),
        limit: safeLimit,
        offset: safeOffset
      };
    }

    const [rowsRes, countRow] = await Promise.all([
      env.DB.prepare(
        `SELECT id, player_name, is_anonymous, score, wave_reached, threats_blocked, max_combo, client_lang, device_hash, created_at
         FROM scores
         WHERE game_id = ?
         ORDER BY score DESC, created_at DESC
         LIMIT ? OFFSET ?`
      )
        .bind(gameId, safeLimit, safeOffset)
        .all(),
      env.DB.prepare('SELECT COUNT(*) AS total FROM scores WHERE game_id = ?')
        .bind(gameId)
        .first()
    ]);

    return {
      scores: rowsRes?.results || [],
      total: Number(countRow?.total || 0),
      limit: safeLimit,
      offset: safeOffset
    };
  } catch {
    return { scores: [], total: 0, limit: safeLimit, offset: safeOffset };
  }
}

export function safeParseArray(raw) {
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
