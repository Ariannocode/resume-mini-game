import { SITE_CONFIG } from '../../site.config.js';
import { constantTimeEqual, verifyPassword } from '../auth/crypto.js';
import { buildSessionCookie, parseCookies, signJwt, verifyJwt } from '../auth/jwt.js';
import { verifyTotpCode } from '../auth/totp.js';
import {
  SESSION_COOKIE_NAME,
  adminSecurityHeaders,
  checkRateLimit,
  getClientIp,
  isSameOrigin,
  jsonResponse,
  sanitizeAvatarData,
  sanitizeUrl
} from '../config/security.js';
import { getAdminScores, invalidatePortfolioCache, safeParseArray } from '../data/store.js';
import { sanitizePlayerName } from './game.js';
import { renderAdminHtml } from '../admin-ui/template.js';

const DUMMY_PBKDF2_SALT = '00000000000000000000000000000000';
const DUMMY_PBKDF2_HASH = '0000000000000000000000000000000000000000000000000000000000000000';

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

function optTrimmedString(val, fallback = '') {
  return typeof val === 'string' ? val.trim() : fallback;
}

function parseLanguageBody(body) {
  if (!isPlainObject(body)) return { error: 'Invalid JSON' };
  const code = optTrimmedString(body.code).toLowerCase();
  if (code.length < 2 || code.length > 10 || /\s/.test(code)) {
    return { error: 'code must be 2 to 10 characters' };
  }
  if (
    !isNonEmptyString(body.name_fa) ||
    !isNonEmptyString(body.name_en) ||
    !isNonEmptyString(body.level_fa) ||
    !isNonEmptyString(body.level_en)
  ) {
    return { error: 'name_fa, name_en, level_fa, and level_en are required' };
  }
  const rawProf = body.proficiency;
  const proficiency =
    rawProf === undefined || rawProf === null || rawProf === '' ? 100 : Number(rawProf);
  if (!Number.isInteger(proficiency) || proficiency < 0 || proficiency > 100) {
    return { error: 'proficiency must be an integer between 0 and 100' };
  }
  const rawSort = body.sort_order;
  const sortOrder =
    rawSort === undefined || rawSort === null || rawSort === '' ? 0 : Number(rawSort);
  if (!Number.isInteger(sortOrder)) {
    return { error: 'sort_order must be an integer' };
  }
  return {
    data: {
      code,
      nameFa: body.name_fa.trim(),
      nameEn: body.name_en.trim(),
      levelFa: body.level_fa.trim(),
      levelEn: body.level_en.trim(),
      proficiency,
      sortOrder
    }
  };
}

export function matchesAdminSecretPath(pathname, env) {
  const configured = String(env.ADMIN_SECRET_PATH || '').replace(/^\/+|\/+$/g, '');
  if (!configured) return false;
  const cleanPath = pathname.replace(/^\/+|\/+$/g, '');
  return constantTimeEqual(cleanPath, configured);
}

async function writeAuditLog(env, { userId = null, action, targetTable = null, targetId = null, status, ip, details = '' }) {
  if (!env.DB) return;
  try {
    await env.DB.prepare(
      `INSERT INTO audit_logs (user_id, action, target_table, target_id, status, ip_address, details)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(userId, action, targetTable, targetId, status, ip, String(details).slice(0, 300))
      .run();
  } catch {
    // Non-fatal
  }
}

async function requireAdminSession(request, env) {
  const jwtSecret = env.JWT_SECRET;
  if (!jwtSecret) return null;
  const cookies = parseCookies(request.headers.get('Cookie'));
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;
  const payload = await verifyJwt(token, jwtSecret);
  if (!payload || payload.type !== 'admin_session' || !payload.sub) return null;
  return payload;
}

export async function handleAdminRoutes(request, env, pathname) {
  // 1. Secret Admin UI Gate (never placed in public/)
  if (request.method === 'GET' && matchesAdminSecretPath(pathname, env)) {
    const session = await requireAdminSession(request, env);
    return new Response(renderAdminHtml({ authenticated: Boolean(session), username: session?.username || '' }), {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        ...adminSecurityHeaders()
      }
    });
  }

  if (!pathname.startsWith('/api/admin/')) {
    return null;
  }

  const ip = getClientIp(request);
  const jwtSecret = env.JWT_SECRET;
  if (!jwtSecret || !env.DB) {
    return jsonResponse({ error: 'Admin service unavailable' }, 503);
  }

  // CSRF Origin protection on all mutating admin endpoints
  if (request.method !== 'GET' && !isSameOrigin(request)) {
    return jsonResponse({ error: 'CSRF Origin check failed' }, 403);
  }

  // 2. Stage 1: Password Login
  if (request.method === 'POST' && pathname === '/api/admin/login') {
    const rl = await checkRateLimit(env.RL_AUTH, `login:${ip}`);
    if (!rl.success) {
      await writeAuditLog(env, { action: 'LOGIN_RATE_LIMIT', status: 'BLOCKED', ip });
      return jsonResponse({ error: 'Too many login attempts. Try again shortly.' }, 429);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON' }, 400);
    }

    if (!isPlainObject(body)) {
      return jsonResponse({ error: 'Invalid JSON' }, 400);
    }

    const username = optTrimmedString(body.username);
    const password = typeof body.password === 'string' ? body.password : '';
    if (!username || !password) {
      return jsonResponse({ error: 'Username and password required' }, 400);
    }

    const user = await env.DB.prepare(
      'SELECT id, username, password_hash, password_salt, is_active FROM users WHERE username = ?'
    )
      .bind(username)
      .first();

    const hasCredentials = Boolean(user && user.is_active === 1 && user.password_salt && user.password_hash);
    const salt = hasCredentials ? user.password_salt : DUMMY_PBKDF2_SALT;
    const hash = hasCredentials ? user.password_hash : DUMMY_PBKDF2_HASH;
    const passwordMatches = await verifyPassword(password, salt, hash);
    const valid = hasCredentials && passwordMatches;
    if (!valid) {
      await writeAuditLog(env, {
        userId: user?.id || null,
        action: 'PASSWORD_LOGIN',
        status: 'FAILED',
        ip,
        details: `username=${username}`
      });
      return jsonResponse({ error: 'Invalid credentials' }, 401);
    }

    const challengeToken = await signJwt(
      { type: 'mfa_challenge', sub: user.id, username: user.username },
      jwtSecret,
      300
    );
    return jsonResponse({ step: 'TOTP_REQUIRED', challengeToken }, 200, adminSecurityHeaders());
  }

  // 3. Stage 2: TOTP Verification (RFC 6238)
  if (request.method === 'POST' && pathname === '/api/admin/verify-totp') {
    const rl = await checkRateLimit(env.RL_AUTH, `totp:${ip}`);
    if (!rl.success) {
      await writeAuditLog(env, { action: 'TOTP_RATE_LIMIT', status: 'BLOCKED', ip });
      return jsonResponse({ error: 'Too many TOTP attempts' }, 429);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON' }, 400);
    }

    if (!isPlainObject(body)) {
      return jsonResponse({ error: 'Invalid JSON' }, 400);
    }

    const challenge = await verifyJwt(body.challengeToken, jwtSecret);
    if (!challenge || challenge.type !== 'mfa_challenge') {
      return jsonResponse({ error: 'Challenge expired or invalid' }, 401);
    }

    const user = await env.DB.prepare('SELECT id, username, totp_secret, is_active FROM users WHERE id = ?')
      .bind(challenge.sub)
      .first();
    if (!user || user.is_active !== 1) {
      return jsonResponse({ error: 'Account unavailable' }, 401);
    }

    const check = await verifyTotpCode(user.totp_secret, body.code, Date.now(), 1, 30);
    if (!check.valid) {
      await writeAuditLog(env, { userId: user.id, action: 'TOTP_VERIFY', status: 'FAILED', ip });
      return jsonResponse({ error: 'Invalid 6-digit TOTP code' }, 401);
    }

    // Atomic monotonic TOTP replay protection in D1 (prevents step reuse and backward step-1 replay)
    const updateRes = await env.DB.prepare(
      "UPDATE users SET last_totp_step = ?, last_login_at = datetime('now') WHERE id = ? AND last_totp_step < ?"
    )
      .bind(check.matchedStep, user.id, check.matchedStep)
      .run();

    const changes = updateRes?.meta?.changes;
    if (typeof changes === 'number') {
      if (changes !== 1) {
        await writeAuditLog(env, { userId: user.id, action: 'TOTP_REPLAY', status: 'BLOCKED', ip });
        return jsonResponse({ error: 'TOTP code already used; wait for next code' }, 409);
      }
    } else {
      // Graceful fallback if mock D1 does not return meta.changes
      if (typeof user.last_totp_step === 'number' && check.matchedStep <= user.last_totp_step) {
        await writeAuditLog(env, { userId: user.id, action: 'TOTP_REPLAY', status: 'BLOCKED', ip });
        return jsonResponse({ error: 'TOTP code already used; wait for next code' }, 409);
      }
      if (env.CONTENT_KV) {
        const replayKey = `totp_used:${user.id}:${check.matchedStep}`;
        const alreadyUsed = await env.CONTENT_KV.get(replayKey);
        if (alreadyUsed) {
          await writeAuditLog(env, { userId: user.id, action: 'TOTP_REPLAY', status: 'BLOCKED', ip });
          return jsonResponse({ error: 'TOTP code already used; wait for next code' }, 409);
        }
        await env.CONTENT_KV.put(replayKey, '1', { expirationTtl: 90 });
      }
    }

    await writeAuditLog(env, { userId: user.id, action: 'ADMIN_LOGIN', status: 'SUCCESS', ip });

    const sessionToken = await signJwt(
      { type: 'admin_session', sub: user.id, username: user.username },
      jwtSecret,
      7200
    );
    const isHttps = new URL(request.url).protocol === 'https:';
    const cookie = buildSessionCookie(SESSION_COOKIE_NAME, sessionToken, 7200, isHttps);

    return jsonResponse(
      { ok: true, username: user.username },
      200,
      { ...adminSecurityHeaders(), 'Set-Cookie': cookie }
    );
  }

  // 4. Logout
  if (request.method === 'POST' && pathname === '/api/admin/logout') {
    const session = await requireAdminSession(request, env);
    if (session) {
      await writeAuditLog(env, { userId: session.sub, action: 'ADMIN_LOGOUT', status: 'SUCCESS', ip });
    }
    const isHttps = new URL(request.url).protocol === 'https:';
    const clearCookie = buildSessionCookie(SESSION_COOKIE_NAME, '', 0, isHttps);
    return jsonResponse({ ok: true }, 200, { ...adminSecurityHeaders(), 'Set-Cookie': clearCookie });
  }

  // 5. All remaining /api/admin/* endpoints require valid session cookie
  const session = await requireAdminSession(request, env);
  if (!session) {
    return jsonResponse({ error: 'Unauthorized' }, 401, adminSecurityHeaders());
  }

  // Bootstrap all dashboard data
  if (request.method === 'GET' && pathname === '/api/admin/bootstrap') {
    const fetchLanguages = async () => {
      try {
        const res = await env.DB.prepare('SELECT * FROM languages ORDER BY sort_order ASC, id ASC').all();
        return res?.results || [];
      } catch {
        return [];
      }
    };

    const [profile, resumeRes, projectsRes, linksRes, languages, adminScores, visitSummary, topPaths, auditRes] = await Promise.all([
      env.DB.prepare('SELECT * FROM site_profile WHERE id = 1').first(),
      env.DB.prepare('SELECT * FROM resume ORDER BY sort_order ASC, id ASC').all(),
      env.DB.prepare('SELECT * FROM projects ORDER BY sort_order ASC, id ASC').all(),
      env.DB.prepare('SELECT * FROM links ORDER BY sort_order ASC, id ASC').all(),
      fetchLanguages(),
      getAdminScores(env, SITE_CONFIG.gameId, { limit: 200, offset: 0 }),
      env.DB.prepare(
        `SELECT COUNT(*) AS total_visits, COUNT(DISTINCT visitor_hash) AS unique_daily_visitors,
                SUM(CASE WHEN lang = 'fa' THEN 1 ELSE 0 END) AS fa_visits,
                SUM(CASE WHEN lang = 'en' THEN 1 ELSE 0 END) AS en_visits
         FROM visits`
      ).first(),
      env.DB.prepare(
        `SELECT path, COUNT(*) AS hits FROM visits GROUP BY path ORDER BY hits DESC LIMIT 10`
      ).all(),
      env.DB.prepare(
        `SELECT id, action, target_table, status, ip_address, details, created_at
         FROM audit_logs ORDER BY id DESC LIMIT 20`
      ).all()
    ]);

    return jsonResponse(
      {
        profile,
        resume: resumeRes?.results || [],
        projects: (projectsRes?.results || []).map((p) => ({ ...p, tech_stack_list: safeParseArray(p.tech_stack) })),
        links: linksRes?.results || [],
        languages,
        scores: adminScores.scores,
        scoresTotal: adminScores.total,
        stats: {
          summary: visitSummary || { total_visits: 0, unique_daily_visitors: 0, fa_visits: 0, en_visits: 0 },
          topPaths: topPaths?.results || []
        },
        auditLogs: auditRes?.results || []
      },
      200,
      adminSecurityHeaders()
    );
  }

  // Update Site Profile
  if (request.method === 'PUT' && pathname === '/api/admin/profile') {
    const body = await request.json().catch(() => null);
    if (!isPlainObject(body) || !isNonEmptyString(body.display_name_fa) || !isNonEmptyString(body.display_name_en)) {
      return jsonResponse({ error: 'Display name (FA & EN) is required' }, 400);
    }
    const theme = SITE_CONFIG.themes.includes(body.active_theme) ? body.active_theme : SITE_CONFIG.defaultTheme;
    const avatarData = sanitizeAvatarData(body.avatar_data);
    await env.DB.prepare(
      `UPDATE site_profile SET
         display_name_fa = ?, display_name_en = ?,
         headline_fa = ?, headline_en = ?,
         bio_fa = ?, bio_en = ?,
         now_status_fa = ?, now_status_en = ?,
         seo_keywords_fa = ?, seo_keywords_en = ?,
         active_theme = ?, avatar_data = ?, updated_by = ?, updated_at = datetime('now')
       WHERE id = 1`
    )
      .bind(
        body.display_name_fa.trim(),
        body.display_name_en.trim(),
        optTrimmedString(body.headline_fa),
        optTrimmedString(body.headline_en),
        optTrimmedString(body.bio_fa),
        optTrimmedString(body.bio_en),
        optTrimmedString(body.now_status_fa),
        optTrimmedString(body.now_status_en),
        optTrimmedString(body.seo_keywords_fa),
        optTrimmedString(body.seo_keywords_en),
        theme,
        avatarData,
        session.sub
      )
      .run();

    await invalidatePortfolioCache(env);
    await writeAuditLog(env, { userId: session.sub, action: 'UPDATE_PROFILE', targetTable: 'site_profile', targetId: 1, status: 'SUCCESS', ip });
    return jsonResponse({ ok: true }, 200, adminSecurityHeaders());
  }

  // Resume CRUD
  if (pathname === '/api/admin/resume' && request.method === 'POST') {
    const b = await request.json().catch(() => null);
    if (
      !isPlainObject(b) ||
      !['experience', 'education', 'skill'].includes(b.section_type) ||
      !isNonEmptyString(b.title_fa) ||
      !isNonEmptyString(b.title_en)
    ) {
      return jsonResponse({ error: 'Valid section_type, title_fa, and title_en are required' }, 400);
    }
    const res = await env.DB.prepare(
      `INSERT INTO resume (section_type, title_fa, title_en, subtitle_fa, subtitle_en, body_fa, body_en, period_label, sort_order, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        b.section_type,
        b.title_fa.trim(),
        b.title_en.trim(),
        optTrimmedString(b.subtitle_fa),
        optTrimmedString(b.subtitle_en),
        optTrimmedString(b.body_fa),
        optTrimmedString(b.body_en),
        optTrimmedString(b.period_label),
        Number(b.sort_order || 0),
        session.sub
      )
      .run();
    await invalidatePortfolioCache(env);
    await writeAuditLog(env, { userId: session.sub, action: 'CREATE_RESUME', targetTable: 'resume', targetId: res.meta?.last_row_id, status: 'SUCCESS', ip });
    return jsonResponse({ ok: true, id: res.meta?.last_row_id }, 201, adminSecurityHeaders());
  }

  const resumeMatch = pathname.match(/^\/api\/admin\/resume\/(\d+)$/);
  if (resumeMatch) {
    const id = Number(resumeMatch[1]);
    if (request.method === 'PUT') {
      const b = await request.json().catch(() => null);
      if (
        !isPlainObject(b) ||
        !['experience', 'education', 'skill'].includes(b.section_type) ||
        !isNonEmptyString(b.title_fa) ||
        !isNonEmptyString(b.title_en)
      ) {
        return jsonResponse({ error: 'Invalid resume payload' }, 400);
      }
      await env.DB.prepare(
        `UPDATE resume SET section_type = ?, title_fa = ?, title_en = ?, subtitle_fa = ?, subtitle_en = ?,
         body_fa = ?, body_en = ?, period_label = ?, sort_order = ?, updated_by = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
        .bind(
          b.section_type,
          b.title_fa.trim(),
          b.title_en.trim(),
          optTrimmedString(b.subtitle_fa),
          optTrimmedString(b.subtitle_en),
          optTrimmedString(b.body_fa),
          optTrimmedString(b.body_en),
          optTrimmedString(b.period_label),
          Number(b.sort_order || 0),
          session.sub,
          id
        )
        .run();
      await invalidatePortfolioCache(env);
      await writeAuditLog(env, { userId: session.sub, action: 'UPDATE_RESUME', targetTable: 'resume', targetId: id, status: 'SUCCESS', ip });
      return jsonResponse({ ok: true }, 200, adminSecurityHeaders());
    }
    if (request.method === 'DELETE') {
      await env.DB.prepare('DELETE FROM resume WHERE id = ?').bind(id).run();
      await invalidatePortfolioCache(env);
      await writeAuditLog(env, { userId: session.sub, action: 'DELETE_RESUME', targetTable: 'resume', targetId: id, status: 'SUCCESS', ip });
      return jsonResponse({ ok: true }, 200, adminSecurityHeaders());
    }
  }

  // Projects CRUD
  if (pathname === '/api/admin/projects' && request.method === 'POST') {
    const b = await request.json().catch(() => null);
    const slug = isPlainObject(b) && typeof b.slug === 'string'
      ? b.slug
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-|-$/g, '')
      : '';
    if (
      !slug ||
      !isNonEmptyString(b?.title_fa) ||
      !isNonEmptyString(b?.title_en) ||
      !isNonEmptyString(b?.summary_fa) ||
      !isNonEmptyString(b?.summary_en)
    ) {
      return jsonResponse({ error: 'Valid slug, titles, and summaries are required' }, 400);
    }
    const stackJson = JSON.stringify(safeParseArray(b.tech_stack));
    const summaryFa = b.summary_fa.trim();
    const summaryEn = b.summary_en.trim();
    const res = await env.DB.prepare(
      `INSERT INTO projects (slug, title_fa, title_en, summary_fa, summary_en, description_fa, description_en, tech_stack, repo_url, live_url, is_featured, sort_order, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        slug,
        b.title_fa.trim(),
        b.title_en.trim(),
        summaryFa,
        summaryEn,
        optTrimmedString(b.description_fa, summaryFa) || summaryFa,
        optTrimmedString(b.description_en, summaryEn) || summaryEn,
        stackJson,
        sanitizeUrl(b.repo_url),
        sanitizeUrl(b.live_url),
        b.is_featured ? 1 : 0,
        Number(b.sort_order || 0),
        session.sub
      )
      .run();
    await invalidatePortfolioCache(env);
    await writeAuditLog(env, { userId: session.sub, action: 'CREATE_PROJECT', targetTable: 'projects', targetId: res.meta?.last_row_id, status: 'SUCCESS', ip });
    return jsonResponse({ ok: true, id: res.meta?.last_row_id }, 201, adminSecurityHeaders());
  }

  const projMatch = pathname.match(/^\/api\/admin\/projects\/(\d+)$/);
  if (projMatch) {
    const id = Number(projMatch[1]);
    if (request.method === 'PUT') {
      const b = await request.json().catch(() => null);
      const slug = isPlainObject(b) && typeof b.slug === 'string'
        ? b.slug
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '')
        : '';
      if (!slug || !isNonEmptyString(b?.title_fa) || !isNonEmptyString(b?.title_en)) {
        return jsonResponse({ error: 'Invalid project payload' }, 400);
      }
      await env.DB.prepare(
        `UPDATE projects SET slug = ?, title_fa = ?, title_en = ?, summary_fa = ?, summary_en = ?,
         description_fa = ?, description_en = ?, tech_stack = ?, repo_url = ?, live_url = ?,
         is_featured = ?, sort_order = ?, updated_by = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
        .bind(
          slug,
          b.title_fa.trim(),
          b.title_en.trim(),
          optTrimmedString(b.summary_fa),
          optTrimmedString(b.summary_en),
          optTrimmedString(b.description_fa),
          optTrimmedString(b.description_en),
          JSON.stringify(safeParseArray(b.tech_stack)),
          sanitizeUrl(b.repo_url),
          sanitizeUrl(b.live_url),
          b.is_featured ? 1 : 0,
          Number(b.sort_order || 0),
          session.sub,
          id
        )
        .run();
      await invalidatePortfolioCache(env);
      await writeAuditLog(env, { userId: session.sub, action: 'UPDATE_PROJECT', targetTable: 'projects', targetId: id, status: 'SUCCESS', ip });
      return jsonResponse({ ok: true }, 200, adminSecurityHeaders());
    }
    if (request.method === 'DELETE') {
      await env.DB.prepare('DELETE FROM projects WHERE id = ?').bind(id).run();
      await invalidatePortfolioCache(env);
      await writeAuditLog(env, { userId: session.sub, action: 'DELETE_PROJECT', targetTable: 'projects', targetId: id, status: 'SUCCESS', ip });
      return jsonResponse({ ok: true }, 200, adminSecurityHeaders());
    }
  }

  // Links CRUD
  if (pathname === '/api/admin/links' && request.method === 'POST') {
    const b = await request.json().catch(() => null);
    const safeUrl = sanitizeUrl(b?.url, true);
    if (
      !isPlainObject(b) ||
      !isNonEmptyString(b.platform) ||
      !isNonEmptyString(b.label_fa) ||
      !isNonEmptyString(b.label_en) ||
      !safeUrl
    ) {
      return jsonResponse({ error: 'Valid platform, labels, and https/mailto URL required' }, 400);
    }
    const platform = b.platform.trim();
    const res = await env.DB.prepare(
      `INSERT INTO links (platform, label_fa, label_en, url, icon_key, sort_order, is_visible, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        platform,
        b.label_fa.trim(),
        b.label_en.trim(),
        safeUrl,
        (optTrimmedString(b.icon_key) || platform).toLowerCase(),
        Number(b.sort_order || 0),
        b.is_visible === false ? 0 : 1,
        session.sub
      )
      .run();
    await invalidatePortfolioCache(env);
    await writeAuditLog(env, { userId: session.sub, action: 'CREATE_LINK', targetTable: 'links', targetId: res.meta?.last_row_id, status: 'SUCCESS', ip });
    return jsonResponse({ ok: true, id: res.meta?.last_row_id }, 201, adminSecurityHeaders());
  }

  const linkMatch = pathname.match(/^\/api\/admin\/links\/(\d+)$/);
  if (linkMatch) {
    const id = Number(linkMatch[1]);
    if (request.method === 'PUT') {
      const b = await request.json().catch(() => null);
      const safeUrl = sanitizeUrl(b?.url, true);
      if (
        !isPlainObject(b) ||
        !isNonEmptyString(b.platform) ||
        !isNonEmptyString(b.label_fa) ||
        !isNonEmptyString(b.label_en) ||
        !safeUrl
      ) {
        return jsonResponse({ error: 'Invalid link payload' }, 400);
      }
      const platform = b.platform.trim();
      await env.DB.prepare(
        `UPDATE links SET platform = ?, label_fa = ?, label_en = ?, url = ?, icon_key = ?,
         sort_order = ?, is_visible = ?, updated_by = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
        .bind(
          platform,
          b.label_fa.trim(),
          b.label_en.trim(),
          safeUrl,
          (optTrimmedString(b.icon_key) || platform).toLowerCase(),
          Number(b.sort_order || 0),
          b.is_visible === false ? 0 : 1,
          session.sub,
          id
        )
        .run();
      await invalidatePortfolioCache(env);
      await writeAuditLog(env, { userId: session.sub, action: 'UPDATE_LINK', targetTable: 'links', targetId: id, status: 'SUCCESS', ip });
      return jsonResponse({ ok: true }, 200, adminSecurityHeaders());
    }
    if (request.method === 'DELETE') {
      await env.DB.prepare('DELETE FROM links WHERE id = ?').bind(id).run();
      await invalidatePortfolioCache(env);
      await writeAuditLog(env, { userId: session.sub, action: 'DELETE_LINK', targetTable: 'links', targetId: id, status: 'SUCCESS', ip });
      return jsonResponse({ ok: true }, 200, adminSecurityHeaders());
    }
  }

  // Languages CRUD
  if (pathname === '/api/admin/languages' && request.method === 'POST') {
    const body = await request.json().catch(() => null);
    const parsed = parseLanguageBody(body);
    if (parsed.error) {
      return jsonResponse({ error: parsed.error }, 400, adminSecurityHeaders());
    }
    const { code, nameFa, nameEn, levelFa, levelEn, proficiency, sortOrder } = parsed.data;
    const res = await env.DB.prepare(
      `INSERT INTO languages (code, name_fa, name_en, level_fa, level_en, proficiency, sort_order, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(code, nameFa, nameEn, levelFa, levelEn, proficiency, sortOrder, session.sub)
      .run();
    const newId = res?.meta?.last_row_id ?? null;
    await invalidatePortfolioCache(env);
    await writeAuditLog(env, {
      userId: session.sub,
      action: 'CREATE_LANGUAGE',
      targetTable: 'languages',
      targetId: newId,
      status: 'SUCCESS',
      ip,
      details: `${code}:${proficiency}`
    });
    return jsonResponse({ ok: true, id: newId }, 201, adminSecurityHeaders());
  }

  const langMatch = pathname.match(/^\/api\/admin\/languages\/(\d+)$/);
  if (langMatch) {
    const id = Number(langMatch[1]);
    if (!Number.isInteger(id) || id <= 0) {
      return jsonResponse({ error: 'Invalid language id' }, 400, adminSecurityHeaders());
    }
    if (request.method === 'PUT') {
      const body = await request.json().catch(() => null);
      const parsed = parseLanguageBody(body);
      if (parsed.error) {
        return jsonResponse({ error: parsed.error }, 400, adminSecurityHeaders());
      }
      const { code, nameFa, nameEn, levelFa, levelEn, proficiency, sortOrder } = parsed.data;
      await env.DB.prepare(
        `UPDATE languages
         SET code = ?, name_fa = ?, name_en = ?, level_fa = ?, level_en = ?,
             proficiency = ?, sort_order = ?, updated_by = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
        .bind(code, nameFa, nameEn, levelFa, levelEn, proficiency, sortOrder, session.sub, id)
        .run();
      await invalidatePortfolioCache(env);
      await writeAuditLog(env, {
        userId: session.sub,
        action: 'UPDATE_LANGUAGE',
        targetTable: 'languages',
        targetId: id,
        status: 'SUCCESS',
        ip,
        details: `${code}:${proficiency}`
      });
      return jsonResponse({ ok: true }, 200, adminSecurityHeaders());
    }
    if (request.method === 'DELETE') {
      await env.DB.prepare('DELETE FROM languages WHERE id = ?').bind(id).run();
      await invalidatePortfolioCache(env);
      await writeAuditLog(env, {
        userId: session.sub,
        action: 'DELETE_LANGUAGE',
        targetTable: 'languages',
        targetId: id,
        status: 'SUCCESS',
        ip
      });
      return jsonResponse({ ok: true }, 200, adminSecurityHeaders());
    }
  }

function parseAdminScoreBody(body) {
  const playerName = sanitizePlayerName(body.player_name ?? body.playerName, false);
  const score = Number(body.score);
  const waveReached = Number(body.wave_reached ?? body.wave ?? 1);
  const threatsBlocked = Number(body.threats_blocked ?? body.threatsBlocked ?? 0);
  const maxCombo = Number(body.max_combo ?? body.maxCombo ?? 0);
  const clientLang = body.client_lang === 'en' ? 'en' : 'fa';

  if (!playerName) return { error: 'player_name is required' };
  if (!Number.isInteger(score) || score < 0 || score > 50000) {
    return { error: 'score must be an integer between 0 and 50000' };
  }
  if (!Number.isInteger(waveReached) || waveReached < 1 || waveReached > 100) {
    return { error: 'wave_reached must be an integer between 1 and 100' };
  }
  if (!Number.isInteger(threatsBlocked) || threatsBlocked < 0 || threatsBlocked > 5000) {
    return { error: 'threats_blocked must be an integer between 0 and 5000' };
  }
  if (!Number.isInteger(maxCombo) || maxCombo < 0 || maxCombo > 500) {
    return { error: 'max_combo must be an integer between 0 and 500' };
  }
  return {
    data: { playerName, score, waveReached, threatsBlocked, maxCombo, clientLang }
  };
}

  // Leaderboard Management (List all, Manual Create/Edit, Delete)
  if (pathname === '/api/admin/scores' && request.method === 'GET') {
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get('limit') || 200);
    const offset = Number(url.searchParams.get('offset') || 0);
    const search = url.searchParams.get('q') || '';
    const result = await getAdminScores(env, SITE_CONFIG.gameId, { limit, offset, search });
    return jsonResponse(result, 200, adminSecurityHeaders());
  }

  if (pathname === '/api/admin/scores' && request.method === 'POST') {
    const body = await request.json().catch(() => null);
    if (!isPlainObject(body)) return jsonResponse({ error: 'Invalid JSON' }, 400, adminSecurityHeaders());

    const parsed = parseAdminScoreBody(body);
    if (parsed.error) return jsonResponse({ error: parsed.error }, 400, adminSecurityHeaders());
    const { playerName, score, waveReached, threatsBlocked, maxCombo, clientLang } = parsed.data;

    const res = await env.DB.prepare(
      `INSERT INTO scores (game_id, player_name, is_anonymous, score, wave_reached, threats_blocked, max_combo, client_lang, device_hash)
       VALUES (?, ?, 0, ?, ?, ?, ?, ?, NULL)`
    )
      .bind(SITE_CONFIG.gameId, playerName, score, waveReached, threatsBlocked, maxCombo, clientLang)
      .run();

    const newId = res?.meta?.last_row_id || null;
    await writeAuditLog(env, {
      userId: session.sub,
      action: 'CREATE_SCORE',
      targetTable: 'scores',
      targetId: newId,
      status: 'SUCCESS',
      ip,
      details: `${playerName}:${score}`
    });
    return jsonResponse({ ok: true, id: newId }, 201, adminSecurityHeaders());
  }

  const scoreMatch = pathname.match(/^\/api\/admin\/scores\/(\d+)$/);
  if (scoreMatch) {
    const id = Number(scoreMatch[1]);
    if (request.method === 'PUT') {
      const body = await request.json().catch(() => null);
      if (!isPlainObject(body)) return jsonResponse({ error: 'Invalid JSON' }, 400, adminSecurityHeaders());

      const parsed = parseAdminScoreBody(body);
      if (parsed.error) return jsonResponse({ error: parsed.error }, 400, adminSecurityHeaders());
      const { playerName, score, waveReached, threatsBlocked, maxCombo, clientLang } = parsed.data;

      await env.DB.prepare(
        `UPDATE scores
         SET player_name = ?, is_anonymous = 0, score = ?, wave_reached = ?, threats_blocked = ?, max_combo = ?, client_lang = ?
         WHERE id = ?`
      )
        .bind(playerName, score, waveReached, threatsBlocked, maxCombo, clientLang, id)
        .run();

      await writeAuditLog(env, {
        userId: session.sub,
        action: 'UPDATE_SCORE',
        targetTable: 'scores',
        targetId: id,
        status: 'SUCCESS',
        ip,
        details: `${playerName}:${score}`
      });
      return jsonResponse({ ok: true }, 200, adminSecurityHeaders());
    }

    if (request.method === 'DELETE') {
      await env.DB.prepare('DELETE FROM scores WHERE id = ?').bind(id).run();
      await writeAuditLog(env, { userId: session.sub, action: 'DELETE_SCORE', targetTable: 'scores', targetId: id, status: 'SUCCESS', ip });
      return jsonResponse({ ok: true }, 200, adminSecurityHeaders());
    }
  }

  return jsonResponse({ error: 'Admin endpoint not found' }, 404, adminSecurityHeaders());
}
