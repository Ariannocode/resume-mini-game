import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';
import { SITE_CONFIG, THEME_PALETTES } from '../site.config.js';
import { hashPassword, randomHex } from '../src/auth/crypto.js';
import { generateTotpCode, generateTotpSecret } from '../src/auth/totp.js';

const ORIGIN = 'https://portfolio.example.workers.dev';
const SECRET_ADMIN_PATH = 'x-gate-9f2a7c';
const JWT_SECRET = 'test-e2e-jwt-secret-at-least-32-chars-long';
const GAME_TOKEN_SECRET = 'test-e2e-game-secret-at-least-32-chars';

function createMockKV() {
  const store = new Map();
  const stats = { gets: 0, puts: 0, deletes: 0 };

  return {
    store,
    stats,
    async get(key, type) {
      stats.gets += 1;
      if (!store.has(key)) return null;
      const raw = store.get(key);
      if (type === 'json') {
        try {
          return JSON.parse(raw);
        } catch {
          return null;
        }
      }
      return raw;
    },
    async put(key, value) {
      stats.puts += 1;
      store.set(key, typeof value === 'string' ? value : JSON.stringify(value));
    },
    async delete(key) {
      stats.deletes += 1;
      store.delete(key);
    }
  };
}

function createMockAssets() {
  const files = new Map([
    ['/css/main.css', { body: '/* pixel css */', type: 'text/css; charset=utf-8' }],
    ['/js/app.js', { body: '// app js', type: 'application/javascript; charset=utf-8' }],
    ['/i18n/en.json', { body: '{"ok":true}', type: 'application/json; charset=utf-8' }],
    ['/i18n/fa.json', { body: '{"ok":true}', type: 'application/json; charset=utf-8' }],
    ['/favicon.svg', { body: '<svg xmlns="http://www.w3.org/2000/svg"></svg>', type: 'image/svg+xml' }]
  ]);

  return {
    async fetch(request) {
      const { pathname } = new URL(request.url);
      const entry = files.get(pathname);
      if (!entry) return new Response('Not Found', { status: 404 });
      return new Response(entry.body, {
        status: 200,
        headers: { 'Content-Type': entry.type }
      });
    }
  };
}

function createMockD1({ adminUser }) {
  const tables = {
    users: [{ ...adminUser }],
    site_profile: [
      {
        id: 1,
        ...SITE_CONFIG.fallbackProfile,
        updated_by: null,
        updated_at: '2026-01-01 00:00:00'
      }
    ],
    resume: [
      {
        id: 1,
        section_type: 'experience',
        title_fa: 'مهندس ارشد بک‌اند و Edge',
        title_en: 'Senior Backend & Edge Engineer',
        subtitle_fa: 'سیستم‌های توزیع‌شده',
        subtitle_en: 'Distributed Cloud Systems',
        body_fa: 'طراحی APIهای کم‌تاخیر با Cloudflare Workers',
        body_en: 'Architected low-latency Cloudflare Worker APIs.',
        period_label: '2024 - Present',
        sort_order: 1
      },
      {
        id: 2,
        section_type: 'skill',
        title_fa: 'بک‌اند و Edge',
        title_en: 'Backend & Edge',
        subtitle_fa: 'Workers, D1, Web Crypto',
        subtitle_en: 'Workers, D1, Web Crypto',
        body_fa: 'معماری سبک',
        body_en: 'Lightweight architectures',
        period_label: 'Core',
        sort_order: 2
      }
    ],
    projects: [
      {
        id: 1,
        slug: 'packet-hero-portfolio',
        title_fa: 'پورتفولیوی پیکسلی + Packet Hero',
        title_en: 'Pixel Portfolio + Packet Hero',
        summary_fa: 'سایت رزومه دوزبانه با Edge SSR و بازی آرکید',
        summary_en: 'Bilingual Edge-SSR resume site with a 60fps arcade game.',
        description_fa: 'توضیح کامل پروژه پورتفولیوی پیکسلی',
        description_en: 'Full description of the Pixel Portfolio project.',
        tech_stack: '["Cloudflare Workers","D1 SQLite","Canvas 2D"]',
        repo_url: 'https://github.com/Ariannocode/resume-mini-game',
        live_url: '',
        is_featured: 1,
        sort_order: 1
      }
    ],
    links: [
      {
        id: 1,
        platform: 'github',
        label_fa: 'گیت‌هاب (GitHub)',
        label_en: 'GitHub',
        url: 'https://github.com/Ariannocode',
        icon_key: 'github',
        sort_order: 1,
        is_visible: 1
      },
      {
        id: 2,
        platform: 'email',
        label_fa: 'ایمیل مستقیم',
        label_en: 'Direct Email',
        url: 'mailto:hello@ariannocode.dev',
        icon_key: 'email',
        sort_order: 2,
        is_visible: 1
      }
    ],
    scores: [
      {
        id: 1,
        game_id: 'bug-ninja',
        player_name: 'SeedGuardian',
        is_anonymous: 0,
        score: 200,
        wave_reached: 2,
        threats_blocked: 15,
        max_combo: 5,
        client_lang: 'en',
        created_at: '2026-01-01 00:00:00'
      }
    ],
    languages: (SITE_CONFIG.fallbackLanguages || []).map((lang) => ({ ...lang })),
    visits: [],
    audit_logs: [],
    game_nonces: new Set()
  };

  let nextId = { scores: 2, languages: 3, visits: 1, audit_logs: 1 };

  function execute(sql, params) {
    const norm = sql.replace(/\s+/g, ' ').trim();

    if (norm.startsWith('SELECT * FROM site_profile WHERE id = 1')) {
      const row = tables.site_profile.find((r) => r.id === 1) || null;
      return { first: row ? { ...row } : null, all: row ? [{ ...row }] : [] };
    }

    if (norm.startsWith('SELECT * FROM resume ORDER BY sort_order ASC, id ASC')) {
      const rows = [...tables.resume].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      return { first: rows[0] || null, all: rows };
    }

    if (norm.startsWith('SELECT * FROM projects ORDER BY sort_order ASC, id ASC')) {
      const rows = [...tables.projects].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      return { first: rows[0] || null, all: rows };
    }

    if (norm.startsWith('SELECT * FROM links WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC')) {
      const rows = tables.links
        .filter((l) => l.is_visible === 1)
        .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      return { first: rows[0] || null, all: rows };
    }

    if (norm.startsWith('SELECT * FROM links ORDER BY sort_order ASC, id ASC')) {
      const rows = [...tables.links].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      return { first: rows[0] || null, all: rows };
    }

    if (norm.startsWith('SELECT * FROM languages ORDER BY sort_order ASC, id ASC')) {
      const rows = [...tables.languages].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      return { first: rows[0] || null, all: rows };
    }

    if (norm.startsWith('INSERT INTO languages')) {
      const [code, name_fa, name_en, level_fa, level_en, proficiency, sort_order, updated_by] = params;
      const row = {
        id: nextId.languages++,
        code,
        name_fa,
        name_en,
        level_fa,
        level_en,
        proficiency,
        sort_order,
        updated_by,
        updated_at: new Date().toISOString()
      };
      tables.languages.push(row);
      return { meta: { last_row_id: row.id, changes: 1 } };
    }

    if (norm.startsWith('UPDATE languages SET')) {
      const [code, name_fa, name_en, level_fa, level_en, proficiency, sort_order, updated_by, id] = params;
      const target = tables.languages.find((l) => l.id === Number(id));
      if (target) {
        Object.assign(target, {
          code,
          name_fa,
          name_en,
          level_fa,
          level_en,
          proficiency,
          sort_order,
          updated_by,
          updated_at: new Date().toISOString()
        });
      }
      return { meta: { last_row_id: Number(id), changes: target ? 1 : 0 } };
    }

    if (norm.startsWith('DELETE FROM languages WHERE id = ?')) {
      const [id] = params;
      const before = tables.languages.length;
      tables.languages = tables.languages.filter((l) => l.id !== Number(id));
      return { meta: { changes: before - tables.languages.length } };
    }

    if (norm.startsWith('SELECT COUNT(*) AS ahead FROM scores')) {
      const [gameId, scoreA, scoreB, createdAt] = params;
      const ahead = tables.scores.filter(
        (s) =>
          s.game_id === gameId &&
          (s.score > Number(scoreA) || (s.score === Number(scoreB) && String(s.created_at) > String(createdAt)))
      ).length;
      return { first: { ahead }, all: [{ ahead }] };
    }

    if (norm.startsWith('SELECT COUNT(*) AS total FROM scores')) {
      const [gameId, pattern] = params;
      const needle = pattern ? String(pattern).replace(/%/g, '').toLowerCase() : '';
      const count = tables.scores.filter(
        (s) => s.game_id === gameId && (!needle || s.player_name.toLowerCase().includes(needle))
      ).length;
      return { first: { total: count }, all: [{ total: count }] };
    }

    if (norm.includes('FROM scores WHERE game_id = ? AND device_hash = ?')) {
      const [gameId, deviceHash] = params;
      const rows = tables.scores
        .filter((s) => s.game_id === gameId && s.device_hash === deviceHash)
        .sort((a, b) => b.score - a.score || a.id - b.id);
      return { first: rows[0] || null, all: rows };
    }

    if (norm.includes('FROM scores WHERE game_id = ? AND player_name LIKE ?')) {
      const [gameId, pattern, limit, offset] = params;
      const needle = String(pattern).replace(/%/g, '').toLowerCase();
      const rows = tables.scores
        .filter((s) => s.game_id === gameId && s.player_name.toLowerCase().includes(needle))
        .sort((a, b) => b.score - a.score || b.created_at.localeCompare(a.created_at))
        .slice(Number(offset || 0), Number(offset || 0) + Number(limit || 200));
      return { first: rows[0] || null, all: rows };
    }

    if (norm.includes('FROM scores WHERE game_id = ?')) {
      const [gameId, limit, offset] = params;
      const rows = tables.scores
        .filter((s) => s.game_id === gameId)
        .sort((a, b) => b.score - a.score || b.created_at.localeCompare(a.created_at))
        .slice(Number(offset || 0), Number(offset || 0) + Number(limit || 10));
      return { first: rows[0] || null, all: rows };
    }

    if (norm.startsWith('INSERT INTO game_nonces (nonce) VALUES (?)')) {
      const [nonce] = params;
      if (tables.game_nonces.has(nonce)) {
        throw new Error('UNIQUE constraint failed: game_nonces.nonce');
      }
      tables.game_nonces.add(nonce);
      return { meta: { last_row_id: 1, changes: 1 } };
    }

    if (norm.startsWith('INSERT INTO scores')) {
      const hasStaticAnon = norm.includes('VALUES (?, ?, 0,');
      let row;
      if (hasStaticAnon) {
        const [game_id, player_name, score, wave_reached, threats_blocked, max_combo, client_lang, device_hash] = params;
        row = {
          id: nextId.scores++,
          game_id,
          player_name,
          is_anonymous: 0,
          score,
          wave_reached,
          threats_blocked,
          max_combo,
          client_lang,
          device_hash: device_hash ?? null,
          created_at: new Date().toISOString()
        };
      } else {
        const [game_id, player_name, is_anonymous, score, wave_reached, threats_blocked, max_combo, client_lang] = params;
        row = {
          id: nextId.scores++,
          game_id,
          player_name,
          is_anonymous,
          score,
          wave_reached,
          threats_blocked,
          max_combo,
          client_lang,
          device_hash: null,
          created_at: new Date().toISOString()
        };
      }
      tables.scores.push(row);
      return { meta: { last_row_id: row.id, changes: 1 } };
    }

    if (norm.startsWith('UPDATE scores SET score = ?')) {
      const [score, wave_reached, threats_blocked, max_combo, client_lang, id] = params;
      const target = tables.scores.find((s) => s.id === Number(id));
      if (target) {
        Object.assign(target, {
          score,
          wave_reached,
          threats_blocked,
          max_combo,
          client_lang,
          created_at: new Date().toISOString()
        });
      }
      return { meta: { last_row_id: Number(id), changes: target ? 1 : 0 } };
    }

    if (norm.startsWith('UPDATE scores SET')) {
      const [player_name, score, wave_reached, threats_blocked, max_combo, client_lang, id] = params;
      const target = tables.scores.find((s) => s.id === Number(id));
      if (target) {
        Object.assign(target, {
          player_name,
          is_anonymous: 0,
          score,
          wave_reached,
          threats_blocked,
          max_combo,
          client_lang
        });
      }
      return { meta: { last_row_id: Number(id), changes: target ? 1 : 0 } };
    }

    if (norm.startsWith('INSERT INTO visits')) {
      const [path, lang, country_code, device_type, visitor_hash] = params;
      const id = nextId.visits++;
      tables.visits.push({
        id,
        path,
        lang,
        country_code,
        device_type,
        visitor_hash,
        visited_at: new Date().toISOString()
      });
      return { meta: { last_row_id: id, changes: 1 } };
    }

    if (norm.startsWith('INSERT INTO audit_logs')) {
      const [user_id, action, target_table, target_id, status, ip_address, details] = params;
      const id = nextId.audit_logs++;
      tables.audit_logs.push({
        id,
        user_id,
        action,
        target_table,
        target_id,
        status,
        ip_address,
        details,
        created_at: new Date().toISOString()
      });
      return { meta: { last_row_id: id, changes: 1 } };
    }

    if (norm.startsWith('SELECT id, username, password_hash, password_salt, is_active FROM users WHERE username = ?')) {
      const [username] = params;
      const user = tables.users.find((u) => u.username === username) || null;
      return { first: user ? { ...user } : null, all: user ? [{ ...user }] : [] };
    }

    if (norm.startsWith('SELECT id, username, totp_secret, is_active FROM users WHERE id = ?')) {
      const [id] = params;
      const user = tables.users.find((u) => u.id === id) || null;
      return { first: user ? { ...user } : null, all: user ? [{ ...user }] : [] };
    }

    if (norm.startsWith("UPDATE users SET last_totp_step = ?, last_login_at = datetime('now') WHERE id = ? AND last_totp_step < ?")) {
      const [step, id] = params;
      const user = tables.users.find((u) => u.id === id);
      if (user && (user.last_totp_step ?? -1) < step) {
        user.last_totp_step = step;
        user.last_login_at = new Date().toISOString();
        return { meta: { changes: 1 } };
      }
      return { meta: { changes: 0 } };
    }

    if (norm.startsWith("UPDATE users SET last_login_at = datetime('now') WHERE id = ?")) {
      const [id] = params;
      const user = tables.users.find((u) => u.id === id);
      if (user) user.last_login_at = new Date().toISOString();
      return { meta: { changes: user ? 1 : 0 } };
    }

    if (norm.includes('AS total_visits') && norm.includes('FROM visits')) {
      const unique = new Set(tables.visits.map((v) => v.visitor_hash)).size;
      const faVisits = tables.visits.filter((v) => v.lang === 'fa').length;
      const enVisits = tables.visits.filter((v) => v.lang === 'en').length;
      const summary = {
        total_visits: tables.visits.length,
        unique_daily_visitors: unique,
        fa_visits: faVisits,
        en_visits: enVisits
      };
      return { first: summary, all: [summary] };
    }

    if (norm.startsWith('SELECT path, COUNT(*) AS hits FROM visits GROUP BY path')) {
      const counts = new Map();
      for (const v of tables.visits) {
        counts.set(v.path, (counts.get(v.path) || 0) + 1);
      }
      const rows = Array.from(counts, ([path, hits]) => ({ path, hits }))
        .sort((a, b) => b.hits - a.hits)
        .slice(0, 10);
      return { first: rows[0] || null, all: rows };
    }

    if (norm.includes('FROM audit_logs ORDER BY id DESC LIMIT 20')) {
      const rows = [...tables.audit_logs].sort((a, b) => b.id - a.id).slice(0, 20);
      return { first: rows[0] || null, all: rows };
    }

    if (norm.startsWith('UPDATE site_profile SET')) {
      const [
        display_name_fa,
        display_name_en,
        headline_fa,
        headline_en,
        bio_fa,
        bio_en,
        now_status_fa,
        now_status_en,
        seo_keywords_fa,
        seo_keywords_en,
        active_theme,
        avatar_data,
        updated_by
      ] = params;
      const profile = tables.site_profile[0];
      Object.assign(profile, {
        display_name_fa,
        display_name_en,
        headline_fa,
        headline_en,
        bio_fa,
        bio_en,
        now_status_fa,
        now_status_en,
        seo_keywords_fa,
        seo_keywords_en,
        active_theme,
        avatar_data,
        updated_by,
        updated_at: new Date().toISOString()
      });
      return { meta: { changes: 1 } };
    }

    throw new Error(`Unsupported mock D1 query: ${norm}`);
  }

  return {
    tables,
    prepare(sql) {
      let boundParams = [];
      const stmt = {
        bind(...args) {
          boundParams = args;
          return stmt;
        },
        async first() {
          return execute(sql, boundParams).first ?? null;
        },
        async all() {
          return { results: execute(sql, boundParams).all ?? [], success: true };
        },
        async run() {
          return { success: true, ...execute(sql, boundParams) };
        }
      };
      return stmt;
    }
  };
}

async function createTestHarness() {
  const password = 'AdminStrongPassword!2026';
  const passwordSalt = randomHex(16);
  const passwordHash = await hashPassword(password, passwordSalt);
  const totpSecret = generateTotpSecret(20);

  const db = createMockD1({
    adminUser: {
      id: 1,
      username: 'arian',
      password_hash: passwordHash,
      password_salt: passwordSalt,
      totp_secret: totpSecret,
      last_totp_step: -1,
      is_active: 1
    }
  });
  const kv = createMockKV();
  const assets = createMockAssets();

  const env = {
    DB: db,
    CONTENT_KV: kv,
    ASSETS: assets,
    SITE_ORIGIN: ORIGIN,
    ADMIN_SECRET_PATH: SECRET_ADMIN_PATH,
    JWT_SECRET,
    GAME_TOKEN_SECRET,
    VISIT_SALT: 'e2e-visit-salt'
  };

  return { env, db, kv, credentials: { username: 'arian', password, totpSecret } };
}

function makeRequest(path, options = {}) {
  return new Request(`${ORIGIN}${path}`, options);
}

function extractCookiePair(setCookieHeader, cookieName) {
  assert.ok(setCookieHeader, 'Expected Set-Cookie header');
  const firstSegment = setCookieHeader.split(';')[0].trim();
  assert.ok(firstSegment.startsWith(`${cookieName}=`), `Expected cookie ${cookieName} in ${setCookieHeader}`);
  return firstSegment;
}

test('E2E (1): Edge SSR bilingual pages, project detail/404, SEO discovery endpoints, and static assets', async () => {
  const { env, kv } = await createTestHarness();

  // Persian RTL home page (/fa/)
  const faRes = await worker.fetch(makeRequest('/fa/'), env);
  assert.equal(faRes.status, 200);
  assert.match(faRes.headers.get('Content-Type') || '', /text\/html/);
  assert.equal(faRes.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(faRes.headers.get('X-Frame-Options'), 'DENY');
  assert.ok(faRes.headers.get('Content-Security-Policy'));
  const faHtml = await faRes.text();
  assert.match(faHtml, /<html lang="fa" dir="rtl"/);
  assert.match(faHtml, new RegExp(`rel="canonical" href="${ORIGIN}/fa/"`));
  assert.match(faHtml, new RegExp(`hreflang="en" href="${ORIGIN}/en/"`));
  assert.match(faHtml, /application\/ld\+json/);
  assert.match(faHtml, /ProfilePage/);
  assert.match(faHtml, /"knowsLanguage":\[/);
  assert.match(faHtml, /about-languages-card/);
  assert.match(faHtml, /id="home-bug-stage"/);
  assert.match(faHtml, /data-view="game"/);
  assert.match(faHtml, /id="btn-mute-sfx"/);
  assert.match(faHtml, /id="btn-pause-game"[^>]*disabled/);
  assert.match(faHtml, /پورتفولیوی پیکسلی \+ Packet Hero/);
  assert.equal(kv.stats.puts, 1, 'Initial SSR should populate portfolio snapshot in KV once');

  // English LTR home page (/en/) should hit cached KV snapshot without extra puts
  const enRes = await worker.fetch(makeRequest('/en/'), env);
  assert.equal(enRes.status, 200);
  const enHtml = await enRes.text();
  assert.match(enHtml, /<html lang="en" dir="ltr"/);
  assert.match(enHtml, new RegExp(`rel="canonical" href="${ORIGIN}/en/"`));
  assert.match(enHtml, new RegExp(`hreflang="fa" href="${ORIGIN}/fa/"`));
  assert.match(enHtml, /Pixel Portfolio \+ Packet Hero/);
  assert.match(enHtml, /id="view-home"/);
  assert.match(enHtml, /id="view-about"/);
  assert.match(enHtml, /about-languages-card/);
  assert.match(enHtml, /Persian \(Farsi\)/);
  assert.match(enHtml, /id="home-bug-stage"/);
  assert.match(enHtml, /id="home-bug-canvas"/);
  assert.match(enHtml, /bug-teaser-hint/);
  assert.match(enHtml, /id="view-projects"/);
  assert.match(enHtml, /id="view-connect"/);
  assert.match(enHtml, /id="view-game"/);
  assert.match(enHtml, /id="btn-mute-sfx"/);
  assert.match(enHtml, /id="btn-pause-game"[^>]*disabled/);
  assert.match(enHtml, /id="bug-ninja-canvas"/);
  assert.match(enHtml, /id="leaderboard-after-section"/);
  assert.match(enHtml, /id="btn-toggle-after-top"/);
  assert.match(enHtml, /id="leaderboard-after-list"/);
  assert.equal(kv.stats.puts, 1, 'Subsequent read should reuse KV snapshot');

  // Public /api/languages endpoint
  const langsApiRes = await worker.fetch(makeRequest('/api/languages'), env);
  assert.equal(langsApiRes.status, 200);
  assert.equal(langsApiRes.headers.get('Cache-Control'), 'public, max-age=60');
  const langsApiBody = await langsApiRes.json();
  assert.equal(langsApiBody.languages.length, 2);
  assert.equal(langsApiBody.languages[0].code, 'fa');
  assert.equal(langsApiBody.languages[1].code, 'en');

  // Project detail SSR (/fa/projects/:slug) -> 200
  const projRes = await worker.fetch(makeRequest('/fa/projects/packet-hero-portfolio'), env);
  assert.equal(projRes.status, 200);
  const projHtml = await projRes.text();
  assert.match(projHtml, /<html lang="fa" dir="rtl"/);
  assert.match(projHtml, /SoftwareSourceCode/);
  assert.match(projHtml, /توضیح کامل پروژه پورتفولیوی پیکسلی/);
  assert.match(projHtml, new RegExp(`rel="canonical" href="${ORIGIN}/fa/projects/packet-hero-portfolio"`));

  // Missing project slug -> 404; malformed URI encoding -> 400
  const missingProjRes = await worker.fetch(makeRequest('/fa/projects/non-existent-slug'), env);
  assert.equal(missingProjRes.status, 404);
  const missingProjHtml = await missingProjRes.text();
  assert.match(missingProjHtml, /<html lang="fa" dir="rtl"/);
  assert.match(missingProjHtml, /پروژه پیدا نشد \(404\)/);

  const badSlugRes = await worker.fetch(makeRequest('/fa/projects/%E0%A4%A'), env);
  assert.equal(badSlugRes.status, 400);

  // /robots.txt (must never leak admin path)
  const robotsRes = await worker.fetch(makeRequest('/robots.txt'), env);
  assert.equal(robotsRes.status, 200);
  assert.match(robotsRes.headers.get('Content-Type') || '', /text\/plain/);
  const robotsTxt = await robotsRes.text();
  assert.match(robotsTxt, /Disallow: \/api\//);
  assert.match(robotsTxt, new RegExp(`Sitemap: ${ORIGIN}/sitemap\\.xml`));
  assert.doesNotMatch(robotsTxt, new RegExp(SECRET_ADMIN_PATH));

  // /sitemap.xml
  const sitemapRes = await worker.fetch(makeRequest('/sitemap.xml'), env);
  assert.equal(sitemapRes.status, 200);
  assert.match(sitemapRes.headers.get('Content-Type') || '', /application\/xml/);
  const sitemapXml = await sitemapRes.text();
  assert.match(sitemapXml, /<urlset/);
  assert.match(sitemapXml, new RegExp(`<loc>${ORIGIN}/fa/</loc>`));
  assert.match(sitemapXml, new RegExp(`<loc>${ORIGIN}/en/</loc>`));
  assert.match(sitemapXml, new RegExp(`${ORIGIN}/fa/projects/packet-hero-portfolio`));
  assert.match(sitemapXml, /xhtml:link rel="alternate" hreflang="x-default"/);
  assert.doesNotMatch(sitemapXml, new RegExp(SECRET_ADMIN_PATH));

  // /llms.txt
  const llmsRes = await worker.fetch(makeRequest('/llms.txt'), env);
  assert.equal(llmsRes.status, 200);
  assert.match(llmsRes.headers.get('Content-Type') || '', /text\/plain/);
  const llmsTxt = await llmsRes.text();
  assert.match(llmsTxt, /# Arian Naseri \(آرین ناصری\)/);
  assert.match(llmsTxt, /## Spoken Languages/);
  assert.match(llmsTxt, /Persian \(Farsi\) \(`FA`\): Native \(100%\)/);
  assert.match(llmsTxt, /## Interactive Arcade: Bug Ninja/);
  assert.match(llmsTxt, /Pixel Portfolio \+ Packet Hero/);
  assert.match(llmsTxt, new RegExp(`${ORIGIN}/en/projects/packet-hero-portfolio`));
  assert.doesNotMatch(llmsTxt, new RegExp(SECRET_ADMIN_PATH));

  // /og-card.svg (EN default and FA RTL variant)
  const ogEnRes = await worker.fetch(makeRequest('/og-card.svg'), env);
  assert.equal(ogEnRes.status, 200);
  assert.match(ogEnRes.headers.get('Content-Type') || '', /image\/svg\+xml/);
  const ogEnSvg = await ogEnRes.text();
  assert.match(ogEnSvg, /<svg/);
  assert.match(ogEnSvg, /BUG NINJA \/\/ DEVELOPER PORTFOLIO/);
  assert.match(ogEnSvg, />Arian Naseri</);

  const ogFaRes = await worker.fetch(makeRequest('/og-card.svg?lang=fa'), env);
  assert.equal(ogFaRes.status, 200);
  const ogFaSvg = await ogFaRes.text();
  assert.match(ogFaSvg, /direction="rtl"/);
  assert.match(ogFaSvg, />آرین ناصری</);

  // Static asset pass-through & unknown route 404
  const cssRes = await worker.fetch(makeRequest('/css/main.css'), env);
  assert.equal(cssRes.status, 200);
  assert.match(await cssRes.text(), /pixel css/);

  const unknownRes = await worker.fetch(makeRequest('/no-such-route'), env);
  assert.equal(unknownRes.status, 404);
});

test('E2E (2): Game session start, score validation/submission, replay 409, and leaderboard read', async (t) => {
  const { env, kv } = await createTestHarness();
  t.mock.timers.enable({ apis: ['Date'], now: 1700000010000 });

  try {
    // 0. Game API fails closed with 503 if GAME_TOKEN_SECRET and JWT_SECRET are unset
    const unconfiguredEnv = { ...env, GAME_TOKEN_SECRET: '', JWT_SECRET: '' };
    const unconfiguredRes = await worker.fetch(makeRequest('/api/game/start', { method: 'POST' }), unconfiguredEnv);
    assert.equal(unconfiguredRes.status, 503);

    // 1. Start game session -> signed gameToken
    const startRes = await worker.fetch(makeRequest('/api/game/start', { method: 'POST' }), env);
    assert.equal(startRes.status, 200);
    const { gameToken } = await startRes.json();
    assert.ok(typeof gameToken === 'string' && gameToken.includes('.'));

    // 2. Immediate submit (< 1500ms) is rejected by anti-tamper check
    const tooFastRes = await worker.fetch(
      makeRequest('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameToken,
          score: 100,
          wave: 2,
          threatsBlocked: 8,
          maxCombo: 3,
          playerName: 'SpeedHack',
          isAnonymous: false,
          lang: 'en'
        })
      }),
      env
    );
    assert.equal(tooFastRes.status, 403);

    // 3. Advance clock by 5 seconds -> empty playerName rejected (no anonymous submit), valid score succeeds (201)
    t.mock.timers.tick(5000);
    const emptyNameRes = await worker.fetch(
      makeRequest('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameToken,
          score: 250,
          wave: 3,
          bugsSliced: 25,
          maxCombo: 6,
          playerName: '   ',
          deviceId: 'device-test-001',
          lang: 'en'
        })
      }),
      env
    );
    assert.equal(emptyNameRes.status, 400);

    const scorePayload = {
      gameToken,
      score: 250,
      wave: 3,
      bugsSliced: 25,
      maxCombo: 6,
      playerName: 'EdgeRunner',
      deviceId: 'device-test-001',
      lang: 'en'
    };
    const submitRes = await worker.fetch(
      makeRequest('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scorePayload)
      }),
      env
    );
    assert.equal(submitRes.status, 201);
    const submitBody = await submitRes.json();
    assert.equal(submitBody.ok, true);
    assert.equal(submitBody.playerName, 'EdgeRunner');
    assert.equal(submitBody.score, 250);
    assert.equal(submitBody.playerRank, 1);
    assert.equal(submitBody.totalPlayers, 2);
    assert.deepEqual(submitBody.afterTopTen, []);
    assert.equal(submitBody.hasMore, false);
    assert.ok(Array.isArray(submitBody.scores));
    assert.equal(submitBody.scores[0].player_name, 'EdgeRunner');

    // 4. Replaying the exact same gameToken must fail with 409 Conflict
    const replayRes = await worker.fetch(
      makeRequest('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scorePayload)
      }),
      env
    );
    assert.equal(replayRes.status, 409);
    const replayBody = await replayRes.json();
    assert.match(replayBody.error, /already submitted/i);

    // 4b. Same deviceId cannot submit under a different playerName (409 DEVICE_NAME_LOCKED), but CAN submit with same name
    const startRes2 = await worker.fetch(makeRequest('/api/game/start', { method: 'POST' }), env);
    const { gameToken: gameToken2 } = await startRes2.json();
    t.mock.timers.tick(5000);
    const diffNameRes = await worker.fetch(
      makeRequest('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameToken: gameToken2,
          score: 300,
          wave: 3,
          bugsSliced: 30,
          maxCombo: 7,
          playerName: 'ImposterName',
          deviceId: 'device-test-001',
          lang: 'en'
        })
      }),
      env
    );
    assert.equal(diffNameRes.status, 409);
    const diffNameBody = await diffNameRes.json();
    assert.equal(diffNameBody.code, 'DEVICE_NAME_LOCKED');
    assert.equal(diffNameBody.lockedName, 'EdgeRunner');

    const sameNameRes = await worker.fetch(
      makeRequest('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameToken: gameToken2,
          score: 300,
          wave: 3,
          bugsSliced: 30,
          maxCombo: 7,
          playerName: 'EdgeRunner',
          deviceId: 'device-test-001',
          lang: 'en'
        })
      }),
      env
    );
    assert.equal(sameNameRes.status, 201);
    const sameNameBody = await sameNameRes.json();
    assert.equal(sameNameBody.keptBest, false);
    assert.equal(sameNameBody.bestScore, 300);

    // 4c. Submitting a lower score from the same device keeps the higher score (300) without adding a duplicate row
    const startRes3 = await worker.fetch(makeRequest('/api/game/start', { method: 'POST' }), env);
    const { gameToken: gameToken3 } = await startRes3.json();
    t.mock.timers.tick(5000);
    const lowerScoreRes = await worker.fetch(
      makeRequest('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameToken: gameToken3,
          score: 120,
          wave: 2,
          bugsSliced: 12,
          maxCombo: 3,
          playerName: 'EdgeRunner',
          deviceId: 'device-test-001',
          lang: 'en'
        })
      }),
      env
    );
    assert.equal(lowerScoreRes.status, 200);
    const lowerScoreBody = await lowerScoreRes.json();
    assert.equal(lowerScoreBody.keptBest, true);
    assert.equal(lowerScoreBody.bestScore, 300);

    // 5. GET /api/scores returns ordered leaderboard with only 1 entry per device (highest score)
    const leaderboardRes = await worker.fetch(makeRequest('/api/scores?limit=5'), env);
    assert.equal(leaderboardRes.status, 200);
    assert.equal(leaderboardRes.headers.get('Cache-Control'), 'public, max-age=15');
    const leaderboardBody = await leaderboardRes.json();
    assert.equal(leaderboardBody.scores.length, 2);
    assert.equal(leaderboardBody.total, 2);
    assert.equal(leaderboardBody.limit, 5);
    assert.equal(leaderboardBody.offset, 0);
    assert.equal(leaderboardBody.hasMore, false);
    assert.equal(leaderboardBody.scores[0].player_name, 'EdgeRunner');
    assert.equal(leaderboardBody.scores[0].score, 300);
    assert.equal(leaderboardBody.scores[1].player_name, 'SeedGuardian');

    // Verify zero KV writes/deletes occurred on public game traffic
    assert.equal(kv.stats.puts, 0);
    assert.equal(kv.stats.deletes, 0);
  } finally {
    t.mock.timers.reset();
  }
});

test('E2E (2b): Paginated leaderboard (#11+ ranks) across GET /api/scores, POST /api/scores, and SSR', async (t) => {
  const { env, db } = await createTestHarness();
  t.mock.timers.enable({ apis: ['Date'], now: 1700000010000 });

  try {
    // Seed 26 existing players with scores 1000 down to 750 (leaving SeedGuardian at 200 -> 27 total)
    for (let i = 0; i < 26; i++) {
      db.tables.scores.push({
        id: 100 + i,
        game_id: 'bug-ninja',
        player_name: `Ninja${String(i + 1).padStart(2, '0')}`,
        is_anonymous: 0,
        score: 1000 - i * 10,
        wave_reached: 4,
        threats_blocked: 25,
        max_combo: 6,
        client_lang: i % 2 === 0 ? 'en' : 'fa',
        device_hash: `seed-dev-${i + 1}`,
        created_at: `2026-01-01 00:${String(i).padStart(2, '0')}:00`
      });
    }

    // Submit a new player scoring 885 -> should rank #13 (between 890 at #12 and 880 at #14)
    const startRes = await worker.fetch(makeRequest('/api/game/start', { method: 'POST' }), env);
    const { gameToken } = await startRes.json();
    t.mock.timers.tick(12000);

    const submitRes = await worker.fetch(
      makeRequest('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameToken,
          score: 885,
          wave: 4,
          bugsSliced: 40,
          maxCombo: 8,
          playerName: 'Rank13Challenger',
          deviceId: 'device-rank-13',
          lang: 'en'
        })
      }),
      env
    );
    assert.equal(submitRes.status, 201);
    const submitBody = await submitRes.json();
    assert.equal(submitBody.playerRank, 13);
    assert.equal(submitBody.totalPlayers, 28);
    assert.equal(submitBody.scores.length, 10);
    assert.equal(submitBody.afterTopTen.length, 15);
    assert.equal(submitBody.afterTopTen[2].player_name, 'Rank13Challenger');
    assert.equal(submitBody.hasMore, true);

    // GET /api/scores?offset=10&limit=15 -> ranks #11-#25 with hasMore: true
    const page1Res = await worker.fetch(makeRequest('/api/scores?offset=10&limit=15'), env);
    assert.equal(page1Res.status, 200);
    const page1 = await page1Res.json();
    assert.equal(page1.scores.length, 15);
    assert.equal(page1.total, 28);
    assert.equal(page1.offset, 10);
    assert.equal(page1.limit, 15);
    assert.equal(page1.hasMore, true);
    assert.equal(page1.scores[2].player_name, 'Rank13Challenger');

    // GET /api/scores?offset=25&limit=20 -> remaining ranks #26-#28 with hasMore: false
    const page2Res = await worker.fetch(makeRequest('/api/scores?offset=25&limit=20'), env);
    assert.equal(page2Res.status, 200);
    const page2 = await page2Res.json();
    assert.equal(page2.scores.length, 3);
    assert.equal(page2.total, 28);
    assert.equal(page2.hasMore, false);
    assert.equal(page2.scores[2].player_name, 'SeedGuardian');

    // SSR /en/ includes top 10, #11-#25 in #leaderboard-after-list, and visible #btn-load-more-scores
    const ssrRes = await worker.fetch(makeRequest('/en/'), env);
    assert.equal(ssrRes.status, 200);
    const ssrHtml = await ssrRes.text();
    assert.match(ssrHtml, /Ninja01/);
    assert.match(ssrHtml, /Rank13Challenger/);
    assert.match(ssrHtml, /id="after-top-count"> \(15\+\)<\/span>/);
    assert.match(ssrHtml, /id="btn-load-more-scores" class="pixel-btn btn-mini lb-load-more">/);
  } finally {
    t.mock.timers.reset();
  }
});

test('E2E (3): Hidden admin gate, 2FA login + TOTP, bootstrap, profile update, CSRF 403, and logout', async (t) => {
  const { env, kv, credentials } = await createTestHarness();
  t.mock.timers.enable({ apis: ['Date'], now: 1700000010000 });

  try {
    // 1. Standard /admin path is hidden (404), and unauthenticated API bootstrap is 401
    const fakeAdminRes = await worker.fetch(makeRequest('/admin'), env);
    assert.equal(fakeAdminRes.status, 404);

    const unauthBootstrap = await worker.fetch(makeRequest('/api/admin/bootstrap'), env);
    assert.equal(unauthBootstrap.status, 401);

    // 2. Secret admin path returns 200 with strict noindex/no-store headers
    const secretGateRes = await worker.fetch(makeRequest(`/${SECRET_ADMIN_PATH}`), env);
    assert.equal(secretGateRes.status, 200);
    assert.equal(secretGateRes.headers.get('X-Robots-Tag'), 'noindex, nofollow, noarchive');
    assert.equal(secretGateRes.headers.get('Cache-Control'), 'no-store, no-cache, must-revalidate');
    const secretGateHtml = await secretGateRes.text();
    assert.match(secretGateHtml, /ADMIN LOGIN/);
    assert.match(secretGateHtml, /AUTHENTICATE/);
    assert.match(secretGateHtml, /RESTRICTED ACCESS/);

    // 3. Stage 1 Login (POST /api/admin/login): bad password -> 401, valid -> 200
    const badLoginRes = await worker.fetch(
      makeRequest('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
        body: JSON.stringify({ username: credentials.username, password: 'WrongPassword!' })
      }),
      env
    );
    assert.equal(badLoginRes.status, 401);

    const loginRes = await worker.fetch(
      makeRequest('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: ORIGIN
        },
        body: JSON.stringify({
          username: credentials.username,
          password: credentials.password
        })
      }),
      env
    );
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.equal(loginBody.step, 'TOTP_REQUIRED');
    assert.ok(loginBody.challengeToken);

    // 4. Stage 2 Verify TOTP (POST /api/admin/verify-totp)
    const totpCode = await generateTotpCode(credentials.totpSecret, Date.now());
    const verifyRes = await worker.fetch(
      makeRequest('/api/admin/verify-totp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: ORIGIN
        },
        body: JSON.stringify({
          challengeToken: loginBody.challengeToken,
          code: totpCode
        })
      }),
      env
    );
    assert.equal(verifyRes.status, 200);
    const verifyBody = await verifyRes.json();
    assert.equal(verifyBody.ok, true);
    assert.equal(verifyBody.username, credentials.username);

    const setCookie = verifyRes.headers.get('Set-Cookie');
    assert.match(setCookie || '', /HttpOnly/);
    assert.match(setCookie || '', /SameSite=Strict/);
    assert.match(setCookie || '', /Secure/);
    const sessionCookie = extractCookiePair(setCookie, 'ph_admin_session');

    // Replaying the same TOTP code within the same 30s step is rejected (409)
    const replayTotpRes = await worker.fetch(
      makeRequest('/api/admin/verify-totp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: ORIGIN
        },
        body: JSON.stringify({
          challengeToken: loginBody.challengeToken,
          code: totpCode
        })
      }),
      env
    );
    assert.equal(replayTotpRes.status, 409);

    // 5. Authenticated GET /api/admin/bootstrap
    const bootstrapRes = await worker.fetch(
      makeRequest('/api/admin/bootstrap', {
        headers: { Cookie: sessionCookie }
      }),
      env
    );
    assert.equal(bootstrapRes.status, 200);
    assert.equal(bootstrapRes.headers.get('X-Robots-Tag'), 'noindex, nofollow, noarchive');
    const bootstrapData = await bootstrapRes.json();
    assert.equal(bootstrapData.profile.display_name_en, 'Arian Naseri');
    assert.equal(bootstrapData.projects.length, 1);
    assert.equal(bootstrapData.languages.length, 2);
    assert.ok(Array.isArray(bootstrapData.auditLogs));
    assert.ok(bootstrapData.auditLogs.some((log) => log.action === 'ADMIN_LOGIN' && log.status === 'SUCCESS'));

    // Populate KV portfolio cache before profile update to verify invalidation
    await worker.fetch(makeRequest('/en/'), env);
    assert.ok(kv.store.has('portfolio_snapshot_v2'));

    // 6. PUT /api/admin/profile WITH matching Origin header -> 200
    const updatedProfile = {
      display_name_fa: 'آریان تست',
      display_name_en: 'Arian Updated',
      headline_fa: 'معمار سیستم‌های Edge',
      headline_en: 'Edge Systems Architect',
      bio_fa: 'بیوگرافی به‌روز شده',
      bio_en: 'Updated E2E portfolio bio.',
      now_status_fa: 'آنلاین',
      now_status_en: 'Online',
      seo_keywords_fa: 'کلودفلر, ورکرز',
      seo_keywords_en: 'cloudflare, workers',
      active_theme: 'retro-gb'
    };
    const updateRes = await worker.fetch(
      makeRequest('/api/admin/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Origin: ORIGIN,
          Cookie: sessionCookie
        },
        body: JSON.stringify(updatedProfile)
      }),
      env
    );
    assert.equal(updateRes.status, 200);
    const updateBody = await updateRes.json();
    assert.equal(updateBody.ok, true);
    assert.equal(updateBody.active_theme, 'cyber');
    assert.equal(kv.store.has('portfolio_snapshot_v2'), false, 'Profile update must invalidate KV cache');

    // Verify public SSR immediately reflects updated profile, cyber fallback, game helper, and no anonymous checkbox
    const updatedEnRes = await worker.fetch(makeRequest('/en/'), env);
    assert.equal(updatedEnRes.status, 200);
    const updatedEnHtml = await updatedEnRes.text();
    assert.match(updatedEnHtml, /Arian Updated/);
    assert.match(updatedEnHtml, /Edge Systems Architect/);
    assert.match(updatedEnHtml, /data-theme="cyber"/);
    assert.match(updatedEnHtml, new RegExp(`<meta name="theme-color" content="${THEME_PALETTES.cyber.bg}" />`));
    assert.match(updatedEnHtml, /game-helper/);
    assert.doesNotMatch(updatedEnHtml, /anon-checkbox/);

    // 6a. Admin PUT /api/admin/profile accepts amber, handheld, and sakura and updates SSR + /og-card.svg
    for (const themeKey of ['amber', 'handheld', 'sakura']) {
      const pal = THEME_PALETTES[themeKey];
      const themeUpdateRes = await worker.fetch(
        makeRequest('/api/admin/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Origin: ORIGIN,
            Cookie: sessionCookie
          },
          body: JSON.stringify({ ...updatedProfile, active_theme: themeKey })
        }),
        env
      );
      assert.equal(themeUpdateRes.status, 200);
      const themeUpdateBody = await themeUpdateRes.json();
      assert.equal(themeUpdateBody.ok, true);
      assert.equal(themeUpdateBody.active_theme, themeKey);
      assert.equal(kv.store.has('portfolio_snapshot_v2'), false);

      const themedSsrRes = await worker.fetch(makeRequest('/en/'), env);
      assert.equal(themedSsrRes.status, 200);
      const themedSsrHtml = await themedSsrRes.text();
      assert.match(themedSsrHtml, new RegExp(`data-theme="${themeKey}"`));
      assert.match(themedSsrHtml, new RegExp(`<meta name="theme-color" content="${pal.bg}" />`));

      const themedOgRes = await worker.fetch(makeRequest('/og-card.svg?lang=en'), env);
      assert.equal(themedOgRes.status, 200);
      const themedOgSvg = await themedOgRes.text();
      assert.match(themedOgSvg, new RegExp(`fill="${pal.bg}"`));
      assert.match(themedOgSvg, new RegExp(`stroke="${pal.primary}"`));
    }

    // 6b. Admin manual score creation, editing, and full participant listing
    const manualScoreRes = await worker.fetch(
      makeRequest('/api/admin/scores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: ORIGIN,
          Cookie: sessionCookie
        },
        body: JSON.stringify({
          player_name: 'ManualChamp',
          score: 990,
          wave_reached: 6,
          threats_blocked: 55,
          max_combo: 12,
          client_lang: 'fa'
        })
      }),
      env
    );
    assert.equal(manualScoreRes.status, 201);
    const manualScoreBody = await manualScoreRes.json();
    assert.equal(manualScoreBody.ok, true);
    assert.ok(manualScoreBody.id);

    const editScoreRes = await worker.fetch(
      makeRequest(`/api/admin/scores/${manualScoreBody.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Origin: ORIGIN,
          Cookie: sessionCookie
        },
        body: JSON.stringify({
          player_name: 'ManualChamp',
          score: 1050,
          wave_reached: 7,
          threats_blocked: 60,
          max_combo: 14,
          client_lang: 'fa'
        })
      }),
      env
    );
    assert.equal(editScoreRes.status, 200);

    const adminScoresRes = await worker.fetch(
      makeRequest('/api/admin/scores?limit=200&q=Manual', {
        headers: { Cookie: sessionCookie }
      }),
      env
    );
    assert.equal(adminScoresRes.status, 200);
    const adminScoresBody = await adminScoresRes.json();
    assert.equal(adminScoresBody.total, 1);
    assert.equal(adminScoresBody.scores[0].score, 1050);

    // 6c. Admin Languages CRUD (POST, PUT, DELETE) with auth, CSRF, validation, and KV cache invalidation
    const unauthLangRes = await worker.fetch(
      makeRequest('/api/admin/languages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
        body: JSON.stringify({
          code: 'de',
          name_fa: 'آلمانی',
          name_en: 'German',
          level_fa: 'متوسط',
          level_en: 'Intermediate',
          proficiency: 65,
          sort_order: 3
        })
      }),
      env
    );
    assert.equal(unauthLangRes.status, 401);

    const csrfLangRes = await worker.fetch(
      makeRequest('/api/admin/languages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
        body: JSON.stringify({
          code: 'de',
          name_fa: 'آلمانی',
          name_en: 'German',
          level_fa: 'متوسط',
          level_en: 'Intermediate',
          proficiency: 65,
          sort_order: 3
        })
      }),
      env
    );
    assert.equal(csrfLangRes.status, 403);

    const badLangRes = await worker.fetch(
      makeRequest('/api/admin/languages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: ORIGIN, Cookie: sessionCookie },
        body: JSON.stringify({
          code: 'x',
          name_fa: 'آلمانی',
          name_en: 'German',
          level_fa: 'متوسط',
          level_en: 'Intermediate',
          proficiency: 150
        })
      }),
      env
    );
    assert.equal(badLangRes.status, 400);

    // Warm KV snapshot before creating language
    await worker.fetch(makeRequest('/en/'), env);
    assert.ok(kv.store.has('portfolio_snapshot_v2'));

    const createLangRes = await worker.fetch(
      makeRequest('/api/admin/languages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: ORIGIN, Cookie: sessionCookie },
        body: JSON.stringify({
          code: 'DE',
          name_fa: 'آلمانی',
          name_en: 'German',
          level_fa: 'متوسط (B1)',
          level_en: 'Intermediate (B1)',
          proficiency: 65,
          sort_order: 3
        })
      }),
      env
    );
    assert.equal(createLangRes.status, 201);
    const createLangBody = await createLangRes.json();
    assert.equal(createLangBody.ok, true);
    assert.ok(createLangBody.id);
    assert.equal(kv.store.has('portfolio_snapshot_v2'), false, 'Language create must invalidate KV cache');

    const afterCreateLangs = await (await worker.fetch(makeRequest('/api/languages'), env)).json();
    assert.equal(afterCreateLangs.languages.length, 3);
    assert.equal(afterCreateLangs.languages[2].code, 'de');
    assert.equal(afterCreateLangs.languages[2].proficiency, 65);

    const langSsrHtml = await (await worker.fetch(makeRequest('/en/'), env)).text();
    assert.match(langSsrHtml, /German/);
    assert.match(langSsrHtml, /width:65%/);
    const langLlmsTxt = await (await worker.fetch(makeRequest('/llms.txt'), env)).text();
    assert.match(langLlmsTxt, /German \(`DE`\): Intermediate \(B1\) \(65%\)/);

    const updateLangRes = await worker.fetch(
      makeRequest(`/api/admin/languages/${createLangBody.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Origin: ORIGIN, Cookie: sessionCookie },
        body: JSON.stringify({
          code: 'de',
          name_fa: 'آلمانی',
          name_en: 'German',
          level_fa: 'پیشرفته (B2)',
          level_en: 'Upper-Intermediate (B2)',
          proficiency: 75,
          sort_order: 3
        })
      }),
      env
    );
    assert.equal(updateLangRes.status, 200);
    assert.equal(kv.store.has('portfolio_snapshot_v2'), false, 'Language update must invalidate KV cache');

    const afterUpdateLangs = await (await worker.fetch(makeRequest('/api/languages'), env)).json();
    assert.equal(afterUpdateLangs.languages[2].proficiency, 75);

    // Warm KV cache again before delete
    await worker.fetch(makeRequest('/en/'), env);
    assert.ok(kv.store.has('portfolio_snapshot_v2'));

    const deleteLangRes = await worker.fetch(
      makeRequest(`/api/admin/languages/${createLangBody.id}`, {
        method: 'DELETE',
        headers: { Origin: ORIGIN, Cookie: sessionCookie }
      }),
      env
    );
    assert.equal(deleteLangRes.status, 200);
    assert.equal(kv.store.has('portfolio_snapshot_v2'), false, 'Language delete must invalidate KV cache');

    const afterDeleteLangs = await (await worker.fetch(makeRequest('/api/languages'), env)).json();
    assert.equal(afterDeleteLangs.languages.length, 2);

    const postLangBootstrap = await (
      await worker.fetch(makeRequest('/api/admin/bootstrap', { headers: { Cookie: sessionCookie } }), env)
    ).json();
    assert.ok(postLangBootstrap.auditLogs.some((log) => log.action === 'CREATE_LANGUAGE'));
    assert.ok(postLangBootstrap.auditLogs.some((log) => log.action === 'UPDATE_LANGUAGE'));
    assert.ok(postLangBootstrap.auditLogs.some((log) => log.action === 'DELETE_LANGUAGE'));

    // 7. CSRF protection: PUT /api/admin/profile WITHOUT Origin (or Referer) -> 403
    const csrfMissingRes = await worker.fetch(
      makeRequest('/api/admin/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: sessionCookie
        },
        body: JSON.stringify(updatedProfile)
      }),
      env
    );
    assert.equal(csrfMissingRes.status, 403);
    assert.match((await csrfMissingRes.json()).error, /CSRF Origin check failed/);

    // Cross-origin Origin header must also fail with 403
    const csrfEvilRes = await worker.fetch(
      makeRequest('/api/admin/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://evil.example',
          Cookie: sessionCookie
        },
        body: JSON.stringify(updatedProfile)
      }),
      env
    );
    assert.equal(csrfEvilRes.status, 403);

    // 8. POST /api/admin/logout clears session cookie
    const logoutRes = await worker.fetch(
      makeRequest('/api/admin/logout', {
        method: 'POST',
        headers: {
          Origin: ORIGIN,
          Cookie: sessionCookie
        }
      }),
      env
    );
    assert.equal(logoutRes.status, 200);
    assert.equal((await logoutRes.json()).ok, true);
    const logoutSetCookie = logoutRes.headers.get('Set-Cookie');
    assert.match(logoutSetCookie || '', /ph_admin_session=;/);
    assert.match(logoutSetCookie || '', /Max-Age=0/);

    const clearedCookie = extractCookiePair(logoutSetCookie, 'ph_admin_session');
    const postLogoutBootstrap = await worker.fetch(
      makeRequest('/api/admin/bootstrap', {
        headers: { Cookie: clearedCookie }
      }),
      env
    );
    assert.equal(postLogoutBootstrap.status, 401);
  } finally {
    t.mock.timers.reset();
  }
});
