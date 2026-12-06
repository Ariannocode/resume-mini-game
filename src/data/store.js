import { SITE_CONFIG } from '../../site.config.js';

const SNAPSHOT_KEY = 'portfolio_snapshot_v1';

export async function getPortfolioData(env) {
  if (env.CONTENT_KV) {
    try {
      const cached = await env.CONTENT_KV.get(SNAPSHOT_KEY, 'json');
      if (cached && cached.profile) {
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

  if (env.DB) {
    try {
      const [profileRes, resumeRes, projectsRes, linksRes] = await Promise.all([
        env.DB.prepare('SELECT * FROM site_profile WHERE id = 1').first(),
        env.DB.prepare('SELECT * FROM resume ORDER BY sort_order ASC, id ASC').all(),
        env.DB.prepare('SELECT * FROM projects ORDER BY sort_order ASC, id ASC').all(),
        env.DB.prepare('SELECT * FROM links WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC').all()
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

      const snapshot = { profile, resume, projects, links };
      if (env.CONTENT_KV) {
        await env.CONTENT_KV.put(SNAPSHOT_KEY, JSON.stringify(snapshot), { expirationTtl: 3600 });
      }
      return snapshot;
    } catch {
      // Return fallback snapshot if DB not yet migrated
    }
  }

  return { profile, resume, projects, links };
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
