import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from '../src/index.js';
import { SITE_CONFIG } from '../site.config.js';
import { hashPassword, randomHex } from '../src/auth/crypto.js';
import { generateTotpCode, generateTotpSecret } from '../src/auth/totp.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.html': 'text/html; charset=utf-8'
};

function parseCliArgs(argv) {
  const opts = { wrangler: false, port: 0, adminPath: '', username: 'admin', password: '', totpSecret: '' };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--wrangler') opts.wrangler = true;
    else if (arg === '--port' && argv[i + 1]) opts.port = Number(argv[++i]) || 0;
    else if (arg === '--admin-path' && argv[i + 1]) opts.adminPath = argv[++i];
    else if (arg === '--admin-user' && argv[i + 1]) opts.username = argv[++i];
    else if (arg === '--admin-pass' && argv[i + 1]) opts.password = argv[++i];
    else if (arg === '--totp-secret' && argv[i + 1]) opts.totpSecret = argv[++i];
  }
  return opts;
}

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function findInPath(names) {
  const pathDirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  const exts = process.platform === 'win32' ? ['', '.exe', '.cmd'] : [''];
  for (const dir of pathDirs) {
    for (const name of names) {
      for (const ext of exts) {
        const candidate = path.join(dir, name + ext);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  return null;
}

/** Resolves a Chromium-based browser executable across Linux, macOS, and Windows. */
function findBrowserExecutable() {
  if (process.env.CHROME_PATH) {
    const override = path.resolve(process.env.CHROME_PATH);
    if (!fs.existsSync(override)) {
      throw new Error(`CHROME_PATH does not exist: ${override}`);
    }
    return override;
  }

  const candidates = [];
  if (process.platform === 'win32') {
    const roots = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
    for (const root of roots) {
      candidates.push(
        path.join(root, 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(root, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
        path.join(root, 'Chromium', 'Application', 'chrome.exe')
      );
    }
  } else if (process.platform === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
    );
  } else {
    candidates.push(
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium',
      '/usr/bin/microsoft-edge'
    );
  }

  for (const p of candidates) {
    if (p && fs.existsSync(p)) return p;
  }

  const fromPath = findInPath([
    'google-chrome',
    'google-chrome-stable',
    'chromium',
    'chromium-browser',
    'chrome',
    'msedge',
    'microsoft-edge'
  ]);
  if (fromPath) return fromPath;

  throw new Error(
    'No Chrome, Chromium, or Edge binary found. Install google-chrome/chromium or set CHROME_PATH=/path/to/browser.'
  );
}

function createMockKV() {
  const store = new Map();
  return {
    async get(key, type) {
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
      store.set(key, typeof value === 'string' ? value : JSON.stringify(value));
    },
    async delete(key) {
      store.delete(key);
    }
  };
}

function createStaticAssetsBinding() {
  return {
    async fetch(request) {
      const { pathname } = new URL(request.url);
      let decoded;
      try {
        decoded = decodeURIComponent(pathname);
      } catch {
        return new Response('Bad Request', { status: 400 });
      }
      const rel = decoded.replace(/^\/+/, '');
      const fullPath = path.resolve(PUBLIC_DIR, rel);
      if (!fullPath.startsWith(PUBLIC_DIR + path.sep)) {
        return new Response('Forbidden', { status: 403 });
      }
      try {
        const stat = await fsp.stat(fullPath);
        if (!stat.isFile()) return new Response('Not Found', { status: 404 });
        const body = await fsp.readFile(fullPath);
        const ext = path.extname(fullPath).toLowerCase();
        return new Response(body, {
          status: 200,
          headers: { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' }
        });
      } catch {
        return new Response('Not Found', { status: 404 });
      }
    }
  };
}

/** Creates an in-memory D1 stub covering public SSR, game leaderboard, and admin CRUD queries. */
function createMockD1({ adminUser }) {
  const seededScores = Array.from({ length: 12 }, (_, idx) => ({
    id: idx + 1,
    game_id: SITE_CONFIG.gameId,
    player_name: `SmokeNinja${String(idx + 1).padStart(2, '0')}`,
    is_anonymous: 0,
    score: 500 - idx * 25,
    wave_reached: Math.max(1, 5 - Math.floor(idx / 3)),
    threats_blocked: 30 - idx,
    max_combo: Math.max(2, 9 - idx),
    client_lang: idx % 2 === 0 ? 'fa' : 'en',
    device_hash: `smoke-dev-${idx + 1}`,
    created_at: `2026-01-01 00:${String(idx).padStart(2, '0')}:00`
  }));

  const tables = {
    users: [{ ...adminUser }],
    site_profile: [
      { id: 1, ...SITE_CONFIG.fallbackProfile, avatar_data: '', updated_by: null, updated_at: '2026-01-01 00:00:00' }
    ],
    resume: [
      {
        id: 1,
        section_type: 'experience',
        title_fa: 'توسعه سیستم‌های بک‌اند',
        title_en: 'Backend & Edge Systems',
        subtitle_fa: 'Workers & Python',
        subtitle_en: 'Workers & Python',
        body_fa: 'طراحی API و معماری کم‌تاخیر',
        body_en: 'Designed low-latency edge APIs.',
        period_label: '2025 - Present',
        sort_order: 1
      },
      {
        id: 2,
        section_type: 'education',
        title_fa: 'مهندسی کامپیوتر',
        title_en: 'B.S. Computer Engineering',
        subtitle_fa: 'دانشگاه آزاد شیراز',
        subtitle_en: 'IAU Shiraz',
        body_fa: 'سیستم‌های توزیع‌شده',
        body_en: 'Distributed computing focus.',
        period_label: 'Shiraz',
        sort_order: 2
      },
      {
        id: 3,
        section_type: 'skill',
        title_fa: 'بک‌اند و Edge',
        title_en: 'Backend & Edge',
        subtitle_fa: 'Python, Django, Cloudflare Workers, D1',
        subtitle_en: 'Python, Django, Cloudflare Workers, D1',
        body_fa: 'معماری سبک',
        body_en: 'Zero-framework systems.',
        period_label: 'Core',
        sort_order: 3
      }
    ],
    projects: [
      {
        id: 1,
        slug: 'bug-ninja-portfolio',
        title_fa: 'پورتفولیوی باگ نینجا',
        title_en: 'Bug Ninja Portfolio',
        summary_fa: 'رزومه پیکسلی دوزبانه روی Cloudflare Workers',
        summary_en: 'Bilingual Edge-SSR pixel resume with HTML5 Canvas game.',
        description_fa: 'توضیح کامل پروژه باگ نینجا',
        description_en: 'Full description of Bug Ninja Portfolio.',
        tech_stack: '["Cloudflare Workers","D1","Canvas 2D"]',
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
        label_fa: 'گیت‌هاب',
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
        url: 'mailto:hello@example.com',
        icon_key: 'email',
        sort_order: 2,
        is_visible: 1
      }
    ],
    languages: (SITE_CONFIG.fallbackLanguages || []).map((l) => ({ ...l })),
    scores: seededScores,
    visits: [],
    audit_logs: [],
    game_nonces: new Set()
  };

  const nextId = { resume: 4, projects: 2, links: 3, languages: 3, scores: 13, visits: 1, audit_logs: 1 };
  const byOrder = (rows) => [...rows].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.id - b.id);
  const byScore = (rows) => [...rows].sort((a, b) => b.score - a.score || String(b.created_at).localeCompare(String(a.created_at)));

  function execute(sql, params) {
    const norm = sql.replace(/\s+/g, ' ').trim();

    if (norm.startsWith('SELECT * FROM site_profile WHERE id = 1')) {
      const row = tables.site_profile[0] || null;
      return { first: row ? { ...row } : null, all: row ? [{ ...row }] : [] };
    }
    if (norm.startsWith('UPDATE site_profile SET')) {
      const [
        display_name_fa, display_name_en, headline_fa, headline_en, bio_fa, bio_en,
        now_status_fa, now_status_en, seo_keywords_fa, seo_keywords_en, active_theme, avatar_data, updated_by
      ] = params;
      Object.assign(tables.site_profile[0], {
        display_name_fa, display_name_en, headline_fa, headline_en, bio_fa, bio_en,
        now_status_fa, now_status_en, seo_keywords_fa, seo_keywords_en, active_theme, avatar_data, updated_by,
        updated_at: new Date().toISOString()
      });
      return { meta: { changes: 1 } };
    }

    if (norm.startsWith('SELECT * FROM resume ORDER BY sort_order ASC, id ASC')) {
      const rows = byOrder(tables.resume);
      return { first: rows[0] || null, all: rows };
    }
    if (norm.startsWith('INSERT INTO resume')) {
      const [section_type, title_fa, title_en, subtitle_fa, subtitle_en, body_fa, body_en, period_label, sort_order, updated_by] = params;
      const row = { id: nextId.resume++, section_type, title_fa, title_en, subtitle_fa, subtitle_en, body_fa, body_en, period_label, sort_order, updated_by };
      tables.resume.push(row);
      return { meta: { last_row_id: row.id, changes: 1 } };
    }
    if (norm.startsWith('UPDATE resume SET')) {
      const [section_type, title_fa, title_en, subtitle_fa, subtitle_en, body_fa, body_en, period_label, sort_order, updated_by, id] = params;
      const target = tables.resume.find((r) => r.id === Number(id));
      if (target) Object.assign(target, { section_type, title_fa, title_en, subtitle_fa, subtitle_en, body_fa, body_en, period_label, sort_order, updated_by });
      return { meta: { changes: target ? 1 : 0 } };
    }
    if (norm.startsWith('DELETE FROM resume WHERE id = ?')) {
      const prev = tables.resume.length;
      tables.resume = tables.resume.filter((r) => r.id !== Number(params[0]));
      return { meta: { changes: prev - tables.resume.length } };
    }

    if (norm.startsWith('SELECT * FROM projects ORDER BY sort_order ASC, id ASC')) {
      const rows = byOrder(tables.projects);
      return { first: rows[0] || null, all: rows };
    }
    if (norm.startsWith('INSERT INTO projects')) {
      const [slug, title_fa, title_en, summary_fa, summary_en, description_fa, description_en, tech_stack, repo_url, live_url, is_featured, sort_order, updated_by] = params;
      const row = { id: nextId.projects++, slug, title_fa, title_en, summary_fa, summary_en, description_fa, description_en, tech_stack, repo_url, live_url, is_featured, sort_order, updated_by };
      tables.projects.push(row);
      return { meta: { last_row_id: row.id, changes: 1 } };
    }
    if (norm.startsWith('UPDATE projects SET')) {
      const [slug, title_fa, title_en, summary_fa, summary_en, description_fa, description_en, tech_stack, repo_url, live_url, is_featured, sort_order, updated_by, id] = params;
      const target = tables.projects.find((p) => p.id === Number(id));
      if (target) Object.assign(target, { slug, title_fa, title_en, summary_fa, summary_en, description_fa, description_en, tech_stack, repo_url, live_url, is_featured, sort_order, updated_by });
      return { meta: { changes: target ? 1 : 0 } };
    }
    if (norm.startsWith('DELETE FROM projects WHERE id = ?')) {
      const prev = tables.projects.length;
      tables.projects = tables.projects.filter((p) => p.id !== Number(params[0]));
      return { meta: { changes: prev - tables.projects.length } };
    }

    if (norm.startsWith('SELECT * FROM links WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC')) {
      const rows = byOrder(tables.links.filter((l) => l.is_visible === 1));
      return { first: rows[0] || null, all: rows };
    }
    if (norm.startsWith('SELECT * FROM links ORDER BY sort_order ASC, id ASC')) {
      const rows = byOrder(tables.links);
      return { first: rows[0] || null, all: rows };
    }
    if (norm.startsWith('INSERT INTO links')) {
      const [platform, label_fa, label_en, url, icon_key, sort_order, is_visible, updated_by] = params;
      const row = { id: nextId.links++, platform, label_fa, label_en, url, icon_key, sort_order, is_visible, updated_by };
      tables.links.push(row);
      return { meta: { last_row_id: row.id, changes: 1 } };
    }
    if (norm.startsWith('UPDATE links SET')) {
      const [platform, label_fa, label_en, url, icon_key, sort_order, is_visible, updated_by, id] = params;
      const target = tables.links.find((l) => l.id === Number(id));
      if (target) Object.assign(target, { platform, label_fa, label_en, url, icon_key, sort_order, is_visible, updated_by });
      return { meta: { changes: target ? 1 : 0 } };
    }
    if (norm.startsWith('DELETE FROM links WHERE id = ?')) {
      const prev = tables.links.length;
      tables.links = tables.links.filter((l) => l.id !== Number(params[0]));
      return { meta: { changes: prev - tables.links.length } };
    }

    if (norm.startsWith('SELECT * FROM languages ORDER BY sort_order ASC, id ASC')) {
      const rows = byOrder(tables.languages);
      return { first: rows[0] || null, all: rows };
    }
    if (norm.startsWith('INSERT INTO languages')) {
      const [code, name_fa, name_en, level_fa, level_en, proficiency, sort_order, updated_by] = params;
      const row = { id: nextId.languages++, code, name_fa, name_en, level_fa, level_en, proficiency, sort_order, updated_by, updated_at: new Date().toISOString() };
      tables.languages.push(row);
      return { meta: { last_row_id: row.id, changes: 1 } };
    }
    if (norm.startsWith('UPDATE languages SET')) {
      const [code, name_fa, name_en, level_fa, level_en, proficiency, sort_order, updated_by, id] = params;
      const target = tables.languages.find((l) => l.id === Number(id));
      if (target) Object.assign(target, { code, name_fa, name_en, level_fa, level_en, proficiency, sort_order, updated_by, updated_at: new Date().toISOString() });
      return { meta: { changes: target ? 1 : 0 } };
    }
    if (norm.startsWith('DELETE FROM languages WHERE id = ?')) {
      const prev = tables.languages.length;
      tables.languages = tables.languages.filter((l) => l.id !== Number(params[0]));
      return { meta: { changes: prev - tables.languages.length } };
    }

    if (norm.startsWith('SELECT COUNT(*) AS ahead FROM scores')) {
      const [gameId, scoreA, scoreB, createdAt] = params;
      const ahead = tables.scores.filter(
        (s) => s.game_id === gameId && (s.score > Number(scoreA) || (s.score === Number(scoreB) && String(s.created_at) > String(createdAt)))
      ).length;
      return { first: { ahead }, all: [{ ahead }] };
    }
    if (norm.startsWith('SELECT COUNT(*) AS total FROM scores')) {
      const [gameId, pattern] = params;
      const needle = pattern ? String(pattern).replace(/%/g, '').toLowerCase() : '';
      const total = tables.scores.filter((s) => s.game_id === gameId && (!needle || s.player_name.toLowerCase().includes(needle))).length;
      return { first: { total }, all: [{ total }] };
    }
    if (norm.includes('FROM scores WHERE game_id = ? AND device_hash = ?')) {
      const [gameId, deviceHash] = params;
      const rows = tables.scores.filter((s) => s.game_id === gameId && s.device_hash === deviceHash).sort((a, b) => b.score - a.score || a.id - b.id);
      return { first: rows[0] || null, all: rows };
    }
    if (norm.includes('FROM scores WHERE game_id = ? AND player_name LIKE ?')) {
      const [gameId, pattern, limit, offset] = params;
      const needle = String(pattern).replace(/%/g, '').toLowerCase();
      const rows = byScore(tables.scores.filter((s) => s.game_id === gameId && s.player_name.toLowerCase().includes(needle)))
        .slice(Number(offset || 0), Number(offset || 0) + Number(limit || 200));
      return { first: rows[0] || null, all: rows };
    }
    if (norm.includes('FROM scores WHERE game_id = ?')) {
      const [gameId, limit, offset] = params;
      const rows = byScore(tables.scores.filter((s) => s.game_id === gameId))
        .slice(Number(offset || 0), Number(offset || 0) + Number(limit || 10));
      return { first: rows[0] || null, all: rows };
    }
    if (norm.startsWith('INSERT INTO game_nonces')) {
      const [nonce] = params;
      if (tables.game_nonces.has(nonce)) throw new Error('UNIQUE constraint failed');
      tables.game_nonces.add(nonce);
      return { meta: { last_row_id: 1, changes: 1 } };
    }
    if (norm.startsWith('INSERT INTO scores')) {
      const hasNullDevice = norm.includes(', NULL)');
      const row = hasNullDevice
        ? {
            id: nextId.scores++, game_id: params[0], player_name: params[1], is_anonymous: 0,
            score: params[2], wave_reached: params[3], threats_blocked: params[4], max_combo: params[5],
            client_lang: params[6], device_hash: null, created_at: new Date().toISOString()
          }
        : {
            id: nextId.scores++, game_id: params[0], player_name: params[1], is_anonymous: 0,
            score: params[2], wave_reached: params[3], threats_blocked: params[4], max_combo: params[5],
            client_lang: params[6], device_hash: params[7] ?? null, created_at: new Date().toISOString()
          };
      tables.scores.push(row);
      return { meta: { last_row_id: row.id, changes: 1 } };
    }
    if (norm.startsWith('UPDATE scores SET score = ?')) {
      const [score, wave_reached, threats_blocked, max_combo, client_lang, id] = params;
      const target = tables.scores.find((s) => s.id === Number(id));
      if (target) Object.assign(target, { score, wave_reached, threats_blocked, max_combo, client_lang, created_at: new Date().toISOString() });
      return { meta: { changes: target ? 1 : 0 } };
    }
    if (norm.startsWith('UPDATE scores SET')) {
      const [player_name, score, wave_reached, threats_blocked, max_combo, client_lang, id] = params;
      const target = tables.scores.find((s) => s.id === Number(id));
      if (target) Object.assign(target, { player_name, is_anonymous: 0, score, wave_reached, threats_blocked, max_combo, client_lang });
      return { meta: { changes: target ? 1 : 0 } };
    }
    if (norm.startsWith('DELETE FROM scores WHERE id = ?')) {
      const prev = tables.scores.length;
      tables.scores = tables.scores.filter((s) => s.id !== Number(params[0]));
      return { meta: { changes: prev - tables.scores.length } };
    }

    if (norm.startsWith('INSERT INTO visits')) {
      const [pathVal, lang, country_code, device_type, visitor_hash] = params;
      const id = nextId.visits++;
      tables.visits.push({ id, path: pathVal, lang, country_code, device_type, visitor_hash, visited_at: new Date().toISOString() });
      return { meta: { last_row_id: id, changes: 1 } };
    }
    if (norm.includes('AS total_visits') && norm.includes('FROM visits')) {
      const summary = {
        total_visits: tables.visits.length,
        unique_daily_visitors: new Set(tables.visits.map((v) => v.visitor_hash)).size,
        fa_visits: tables.visits.filter((v) => v.lang === 'fa').length,
        en_visits: tables.visits.filter((v) => v.lang === 'en').length
      };
      return { first: summary, all: [summary] };
    }
    if (norm.startsWith('SELECT path, COUNT(*) AS hits FROM visits')) {
      const counts = new Map();
      for (const v of tables.visits) counts.set(v.path, (counts.get(v.path) || 0) + 1);
      const rows = Array.from(counts, ([pathKey, hits]) => ({ path: pathKey, hits })).sort((a, b) => b.hits - a.hits).slice(0, 10);
      return { first: rows[0] || null, all: rows };
    }

    if (norm.startsWith('INSERT INTO audit_logs')) {
      const [user_id, action, target_table, target_id, status, ip_address, details] = params;
      const id = nextId.audit_logs++;
      tables.audit_logs.push({ id, user_id, action, target_table, target_id, status, ip_address, details, created_at: new Date().toISOString() });
      return { meta: { last_row_id: id, changes: 1 } };
    }
    if (norm.includes('FROM audit_logs ORDER BY id DESC LIMIT 20')) {
      const rows = [...tables.audit_logs].sort((a, b) => b.id - a.id).slice(0, 20);
      return { first: rows[0] || null, all: rows };
    }

    if (norm.startsWith('SELECT id, username, password_hash, password_salt, is_active FROM users WHERE username = ?')) {
      const u = tables.users.find((x) => x.username === params[0]) || null;
      return { first: u ? { ...u } : null, all: u ? [{ ...u }] : [] };
    }
    if (norm.startsWith('SELECT id, username, totp_secret, is_active FROM users WHERE id = ?')) {
      const u = tables.users.find((x) => x.id === params[0]) || null;
      return { first: u ? { ...u } : null, all: u ? [{ ...u }] : [] };
    }
    if (norm.startsWith('UPDATE users SET last_totp_step = ?')) {
      const [step, id] = params;
      const u = tables.users.find((x) => x.id === id);
      if (u && (u.last_totp_step ?? -1) < step) {
        u.last_totp_step = step;
        u.last_login_at = new Date().toISOString();
        return { meta: { changes: 1 } };
      }
      return { meta: { changes: 0 } };
    }

    throw new Error(`Unsupported mock D1 query: ${norm}`);
  }

  return {
    prepare(sql) {
      let bound = [];
      const stmt = {
        bind(...args) {
          bound = args;
          return stmt;
        },
        async first() {
          return execute(sql, bound).first ?? null;
        },
        async all() {
          return { results: execute(sql, bound).all ?? [], success: true };
        },
        async run() {
          return { success: true, ...execute(sql, bound) };
        }
      };
      return stmt;
    }
  };
}

/** Boots a local HTTP server backed directly by src/index.js Worker fetch handler. */
async function startWorkerServer(opts) {
  const password = opts.password || `SmokePass-${randomHex(6)}!`;
  const salt = randomHex(16);
  const passwordHash = await hashPassword(password, salt);
  const totpSecret = opts.totpSecret || generateTotpSecret(20);
  const adminPath = (opts.adminPath || `x-smoke-${randomHex(4)}`).replace(/^\/+|\/+$/g, '');

  const env = {
    DB: createMockD1({
      adminUser: {
        id: 1,
        username: opts.username,
        password_hash: passwordHash,
        password_salt: salt,
        totp_secret: totpSecret,
        last_totp_step: -1,
        is_active: 1
      }
    }),
    CONTENT_KV: createMockKV(),
    ASSETS: createStaticAssetsBinding(),
    DEFAULT_LANG: 'fa',
    SITE_ORIGIN: '',
    ADMIN_SECRET_PATH: adminPath,
    JWT_SECRET: randomHex(32),
    GAME_TOKEN_SECRET: randomHex(32),
    VISIT_SALT: randomHex(16)
  };

  const server = http.createServer(async (req, res) => {
    try {
      const port = server.address().port;
      const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${port}`);
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (Array.isArray(v)) {
          for (const item of v) headers.append(k, item);
        } else if (v !== undefined) {
          headers.set(k, v);
        }
      }
      const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
      let body;
      if (hasBody) {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        body = Buffer.concat(chunks);
      }

      const webRes = await worker.fetch(new Request(reqUrl.toString(), { method: req.method, headers, body }), env);
      const setCookies = typeof webRes.headers.getSetCookie === 'function' ? webRes.headers.getSetCookie() : [];
      for (const [k, v] of webRes.headers.entries()) {
        if (k.toLowerCase() === 'set-cookie') continue;
        res.setHeader(k, v);
      }
      if (setCookies.length) res.setHeader('set-cookie', setCookies);

      res.statusCode = webRes.status;
      res.end(Buffer.from(await webRes.arrayBuffer()));
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end(`Smoke server error: ${err?.stack || err}`);
    }
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(opts.port || 0, '127.0.0.1', resolve);
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  return {
    baseUrl,
    adminCreds: { adminPath, username: opts.username, password, totpSecret },
    close: () => new Promise((resolve) => server.close(resolve))
  };
}

/** Optional Wrangler dev runner when --wrangler is passed explicitly. */
async function startWranglerServer(opts) {
  const port = opts.port || 8788;
  const bin = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const proc = spawn(bin, ['wrangler', 'dev', '--ip', '127.0.0.1', '--port', String(port)], {
    cwd: ROOT_DIR,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: process.platform === 'win32'
  });
  let logs = '';
  proc.stdout.on('data', (c) => { logs += c.toString(); });
  proc.stderr.on('data', (c) => { logs += c.toString(); });

  const baseUrl = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 25000;
  while (Date.now() < deadline) {
    if (proc.exitCode !== null) {
      throw new Error(`wrangler dev exited early (${proc.exitCode}):\n${logs}`);
    }
    try {
      const r = await fetch(`${baseUrl}/en/`);
      if (r.ok) break;
    } catch {
      // Wait for dev server boot
    }
    await sleep(300);
  }

  return {
    baseUrl,
    adminCreds: opts.adminPath && opts.password && opts.totpSecret
      ? { adminPath: opts.adminPath, username: opts.username, password: opts.password, totpSecret: opts.totpSecret }
      : null,
    close: async () => {
      proc.kill('SIGTERM');
      await sleep(250);
      if (proc.exitCode === null) proc.kill('SIGKILL');
    }
  };
}

/** Minimal zero-dependency Chrome DevTools Protocol WebSocket client. */
class CdpClient {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.eventHandlers = new Map();

    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(typeof event.data === 'string' ? event.data : event.data.toString());
      if (msg.id) {
        const entry = this.pending.get(msg.id);
        if (!entry) return;
        clearTimeout(entry.timer);
        this.pending.delete(msg.id);
        if (msg.error) entry.reject(new Error(`CDP ${entry.method} failed: ${msg.error.message}`));
        else entry.resolve(msg.result || {});
        return;
      }
      const handlers = this.eventHandlers.get(msg.sessionId || '');
      if (handlers) {
        for (const fn of handlers) fn(msg.method, msg.params || {});
      }
    });

    ws.addEventListener('close', () => {
      for (const [, entry] of this.pending) {
        clearTimeout(entry.timer);
        entry.reject(new Error(`CDP connection closed while awaiting ${entry.method}`));
      }
      this.pending.clear();
    });
  }

  onSessionEvent(sessionId, fn) {
    const key = sessionId || '';
    if (!this.eventHandlers.has(key)) this.eventHandlers.set(key, new Set());
    this.eventHandlers.get(key).add(fn);
    return () => this.eventHandlers.get(key)?.delete(fn);
  }

  send(method, params = {}, sessionId = undefined, timeoutMs = 15000) {
    const id = this.nextId++;
    const payload = sessionId ? { id, sessionId, method, params } : { id, method, params };
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP timeout (${timeoutMs}ms) for ${method}`));
      }, timeoutMs);
      this.pending.set(id, { method, resolve, reject, timer });
      this.ws.send(JSON.stringify(payload));
    });
  }
}

async function getFreePort() {
  const srv = net.createServer();
  await new Promise((resolve, reject) => {
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', resolve);
  });
  const { port } = srv.address();
  await new Promise((resolve) => srv.close(resolve));
  return port;
}

async function resolveDevToolsWsUrl({ proc, debugPort, userDataDir, executable, getStderr }) {
  const deadline = Date.now() + 15000;
  let spawnFailure = null;
  let exitedNonZero = null;

  proc.once('error', (err) => {
    spawnFailure = new Error(`Failed to start browser (${executable}): ${err.message}`);
  });
  proc.once('exit', (code) => {
    if (code && code !== 0) {
      exitedNonZero = new Error(`Browser (${executable}) exited early with code ${code}.\nStderr:\n${getStderr()}`);
    }
  });

  while (Date.now() < deadline) {
    if (spawnFailure) throw spawnFailure;
    if (exitedNonZero) throw exitedNonZero;

    const match = getStderr().match(/DevTools listening on (ws:\/\/[^\s]+)/);
    if (match) return match[1];

    try {
      const activePortPath = path.join(userDataDir, 'DevToolsActivePort');
      if (fs.existsSync(activePortPath)) {
        const [portLine, pathLine] = (await fsp.readFile(activePortPath, 'utf8')).trim().split(/\r?\n/);
        if (portLine && pathLine) return `ws://127.0.0.1:${portLine}${pathLine}`;
      }
    } catch {
      // File may not exist yet
    }

    try {
      const res = await fetch(`http://127.0.0.1:${debugPort}/json/version`);
      if (res.ok) {
        const info = await res.json();
        if (info?.webSocketDebuggerUrl) return info.webSocketDebuggerUrl;
      }
    } catch {
      // Browser DevTools endpoint still booting
    }

    await sleep(100);
  }

  throw new Error(`Timed out waiting for browser DevTools endpoint on port ${debugPort}.\nStderr:\n${getStderr()}`);
}

async function launchBrowser() {
  const executable = findBrowserExecutable();
  const userDataDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'ph-smoke-browser-'));
  const debugPort = await getFreePort();
  const args = [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--disable-background-networking',
    '--disable-features=Translate',
    '--autoplay-policy=no-user-gesture-required',
    '--no-sandbox',
    '--disable-setuid-sandbox',
    'about:blank'
  ];

  const proc = spawn(executable, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });

  const wsUrl = await resolveDevToolsWsUrl({
    proc,
    debugPort,
    userDataDir,
    executable,
    getStderr: () => stderr
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', () => reject(new Error(`Failed to connect CDP WebSocket: ${wsUrl}`)), { once: true });
  });

  const client = new CdpClient(ws);
  return {
    executable,
    client,
    close: async () => {
      try {
        await client.send('Browser.close').catch(() => {});
      } catch {
        // Ignore close RPC failures
      }
      try {
        ws.close();
      } catch {}
      await sleep(200);
      if (proc.exitCode === null) proc.kill('SIGKILL');
      await fsp.rm(userDataDir, { recursive: true, force: true }).catch(() => {});
    }
  };
}

/** Creates an incognito page session with strict runtime/console/pageerror capture. */
async function createPageController(client) {
  const { browserContextId } = await client.send('Target.createBrowserContext');
  const { targetId } = await client.send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await client.send('Target.attachToTarget', { targetId, flatten: true });

  const errors = [];
  let loadResolver = null;
  const armLoad = () => new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      loadResolver = null;
      reject(new Error('Timed out waiting for Page.loadEventFired'));
    }, 15000);
    loadResolver = () => {
      clearTimeout(timer);
      loadResolver = null;
      resolve();
    };
  });

  const off = client.onSessionEvent(sessionId, (method, params) => {
    if (method === 'Page.loadEventFired' && loadResolver) {
      loadResolver();
    } else if (method === 'Runtime.exceptionThrown') {
      const ex = params.exceptionDetails || {};
      const detail = ex.exception?.description || ex.exception?.value || ex.text || 'Uncaught exception';
      errors.push(`Runtime.exceptionThrown: ${detail}`);
    } else if (method === 'Runtime.consoleAPICalled' && params.type === 'error') {
      const msg = (params.args || []).map((a) => a.value ?? a.description ?? a.type).join(' ');
      errors.push(`console.error: ${msg}`);
    } else if (method === 'Log.entryAdded' && params.entry?.level === 'error') {
      errors.push(`Log.error: ${params.entry.text}`);
    }
  });

  await client.send('Page.enable', {}, sessionId);
  await client.send('Runtime.enable', {}, sessionId);
  await client.send('Log.enable', {}, sessionId);
  await client.send(
    'Page.addScriptToEvaluateOnNewDocument',
    {
      source: `
        window.__smokeErrors = [];
        window.addEventListener('error', (e) => {
          window.__smokeErrors.push('pageerror: ' + (e.error?.stack || e.message || String(e)));
        });
        window.addEventListener('unhandledrejection', (e) => {
          window.__smokeErrors.push('unhandledrejection: ' + (e.reason?.stack || String(e.reason)));
        });
      `
    },
    sessionId
  );

  const rawEval = async (expression) => {
    const res = await client.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (res.exceptionDetails) {
      const msg = res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Evaluation failed';
      throw new Error(`Page eval exception: ${msg}`);
    }
    return res.result?.value;
  };

  const assertNoErrors = async (stepLabel) => {
    const pageErrors = await rawEval('Array.isArray(window.__smokeErrors) ? window.__smokeErrors.slice() : []').catch(() => []);
    const all = [...errors, ...pageErrors];
    if (all.length > 0) {
      throw new Error(`Browser errors during [${stepLabel}]:\n  - ${all.join('\n  - ')}`);
    }
  };

  const settlePage = async (loadPromise, label) => {
    await loadPromise;
    await rawEval(`(async () => {
      if (document.readyState !== 'complete') {
        await new Promise((r) => window.addEventListener('load', r, { once: true }));
      }
      if (document.fonts?.ready) await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    })()`);
    await assertNoErrors(label);
  };

  return {
    async setViewport(width, height) {
      await client.send(
        'Emulation.setDeviceMetricsOverride',
        { width, height, deviceScaleFactor: width < 600 ? 2 : 1, mobile: width < 600 },
        sessionId
      );
      await rawEval('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
    },

    async goto(url) {
      const loaded = armLoad();
      await client.send('Page.navigate', { url }, sessionId);
      await settlePage(loaded, `navigate ${url}`);
    },

    async waitForReload(triggerFn, label) {
      const loaded = armLoad();
      await triggerFn();
      await settlePage(loaded, label);
    },

    async evalJs(expression, label = 'evalJs') {
      const val = await rawEval(expression);
      await assertNoErrors(label);
      return val;
    },

    async waitFor(predicateExpr, timeoutMs = 5000, label = 'condition') {
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        const result = await rawEval(predicateExpr);
        await assertNoErrors(`waitFor ${label}`);
        if (result) return result;
        await sleep(50);
      }
      throw new Error(`Timed out after ${timeoutMs}ms waiting for: ${label}`);
    },

    async assertNoOverflow(label) {
      const metrics = await rawEval(`({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        innerWidth: window.innerWidth
      })`);
      await assertNoErrors(`overflow ${label}`);
      assert(
        metrics.scrollWidth <= metrics.innerWidth && metrics.clientWidth <= metrics.innerWidth,
        `Horizontal overflow in [${label}]: scrollWidth=${metrics.scrollWidth}, clientWidth=${metrics.clientWidth}, innerWidth=${metrics.innerWidth}`
      );
    },

    async click(selector) {
      const pt = await rawEval(`(() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) return { missing: true };
        el.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
      })()`);
      assert(pt && !pt.missing, `Missing click target: ${selector}`);
      assert(pt.w > 0 && pt.h > 0, `Invisible click target: ${selector}`);
      await client.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y }, sessionId);
      await client.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 }, sessionId);
      await client.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 }, sessionId);
      await assertNoErrors(`click ${selector}`);
    },

    async swipe(points) {
      assert(points.length >= 2, 'Swipe requires at least 2 points');
      await client.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: points[0].x, y: points[0].y }, sessionId);
      await client.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: points[0].x, y: points[0].y, button: 'left', clickCount: 1 }, sessionId);
      for (let i = 1; i < points.length; i++) {
        await client.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: points[i].x, y: points[i].y, buttons: 1 }, sessionId);
      }
      const last = points[points.length - 1];
      await client.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: last.x, y: last.y, button: 'left', clickCount: 1 }, sessionId);
      await assertNoErrors('swipe');
    },

    async fillInput(selector, value) {
      await rawEval(`(() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) throw new Error('Missing input: ' + ${JSON.stringify(selector)});
        el.scrollIntoView({ behavior: 'instant', block: 'center' });
        el.focus();
        el.value = '';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      })()`);
      if (value) {
        await client.send('Input.insertText', { text: String(value) }, sessionId);
      }
      const actual = await rawEval(`document.querySelector(${JSON.stringify(selector)}).value`);
      assert(actual === String(value), `Input ${selector} expected "${value}", got "${actual}"`);
      await assertNoErrors(`fillInput ${selector}`);
    },

    async selectOption(selector, value) {
      const actual = await rawEval(`(() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) throw new Error('Missing select: ' + ${JSON.stringify(selector)});
        el.value = ${JSON.stringify(value)};
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return el.value;
      })()`);
      assert(actual === value, `Select ${selector} expected "${value}", got "${actual}"`);
      await assertNoErrors(`selectOption ${selector}`);
    },

    assertNoErrors,

    async close() {
      off();
      await client.send('Target.closeTarget', { targetId }).catch(() => {});
      await client.send('Target.disposeBrowserContext', { browserContextId }).catch(() => {});
    }
  };
}

/** Flow 1: Public bilingual (/fa/ RTL & /en/ LTR) across mobile (375x667) & desktop (1024x768). */
async function runPublicPortfolioChecks(page, baseUrl) {
  const cases = [
    { lang: 'fa', dir: 'rtl', width: 375, height: 667, label: 'FA RTL mobile 375x667' },
    { lang: 'fa', dir: 'rtl', width: 1024, height: 768, label: 'FA RTL desktop 1024x768' },
    { lang: 'en', dir: 'ltr', width: 375, height: 667, label: 'EN LTR mobile 375x667' },
    { lang: 'en', dir: 'ltr', width: 1024, height: 768, label: 'EN LTR desktop 1024x768' }
  ];

  for (const c of cases) {
    await page.setViewport(c.width, c.height);
    await page.goto(`${baseUrl}/${c.lang}/`);

    const docMeta = await page.evalJs(`({
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      computedDir: getComputedStyle(document.documentElement).direction,
      homeActive: document.getElementById('view-home')?.classList.contains('active')
    })`, c.label);
    assert(docMeta.lang === c.lang, `${c.label}: expected lang=${c.lang}, got ${docMeta.lang}`);
    assert(docMeta.dir === c.dir && docMeta.computedDir === c.dir, `${c.label}: expected dir=${c.dir}, got ${docMeta.dir}/${docMeta.computedDir}`);
    assert(docMeta.homeActive, `${c.label}: #view-home should be active`);
    await page.assertNoOverflow(`${c.label} #view-home`);

    // Verify #home-bug-canvas has zero border/box/background and renders non-empty pixels
    const canvasStyle = await page.evalJs(`(() => {
      const stage = document.getElementById('home-bug-stage');
      const canvas = document.getElementById('home-bug-canvas');
      if (!stage || !canvas) return null;
      const cs = getComputedStyle(canvas);
      const ss = getComputedStyle(stage);
      const rect = canvas.getBoundingClientRect();
      return {
        rectW: rect.width,
        rectH: rect.height,
        borders: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth,
                  ss.borderTopWidth, ss.borderRightWidth, ss.borderBottomWidth, ss.borderLeftWidth],
        shadows: [cs.boxShadow, ss.boxShadow],
        bgs: [cs.backgroundColor, ss.backgroundColor]
      };
    })()`, `${c.label} canvas style`);

    assert(canvasStyle && canvasStyle.rectW > 0 && canvasStyle.rectH > 0, `${c.label}: #home-bug-canvas not visible`);
    assert(canvasStyle.borders.every((b) => b === '0px'), `${c.label}: #home-bug-canvas/stage has non-zero border: ${canvasStyle.borders.join(',')}`);
    assert(canvasStyle.shadows.every((s) => s === 'none'), `${c.label}: #home-bug-canvas/stage has box-shadow: ${canvasStyle.shadows.join(',')}`);
    assert(canvasStyle.bgs.every((bg) => bg === 'rgba(0, 0, 0, 0)'), `${c.label}: #home-bug-canvas/stage has non-transparent bg: ${canvasStyle.bgs.join(',')}`);

    // Wait for non-empty pixels on #home-bug-canvas and swipe a rendered bug to enter #view-game
    let enteredGame = false;
    for (let attempt = 0; attempt < 3 && !enteredGame; attempt++) {
      const hitPt = await page.waitFor(`(() => {
        const c = document.getElementById('home-bug-canvas');
        const ctx = c.getContext('2d');
        const { width, height } = c;
        const data = ctx.getImageData(0, 0, width, height).data;
        let seedX = -1, seedY = -1;
        for (let y = 12; y < height - 12 && seedX < 0; y += 2) {
          for (let x = 12; x < width - 12; x += 2) {
            if (data[(y * width + x) * 4 + 3] > 30) {
              seedX = x;
              seedY = y;
              break;
            }
          }
        }
        if (seedX < 0) return null;
        let sumX = 0, sumY = 0, count = 0;
        for (let y = Math.max(0, seedY - 28); y < Math.min(height, seedY + 28); y += 2) {
          for (let x = Math.max(0, seedX - 28); x < Math.min(width, seedX + 28); x += 2) {
            if (data[(y * width + x) * 4 + 3] > 30) {
              sumX += x;
              sumY += y;
              count++;
            }
          }
        }
        const rect = c.getBoundingClientRect();
        const cx = rect.left + ((sumX / count) / width) * rect.width;
        const cy = rect.top + ((sumY / count) / height) * rect.height;
        return { cx, cy, count };
      })()`, 2500, `${c.label} #home-bug-canvas non-empty pixels`);

      assert(hitPt.count > 0, `${c.label}: #home-bug-canvas rendered zero pixels`);
      await page.evalJs(`document.getElementById('home-bug-canvas').scrollIntoView({ behavior: 'instant', block: 'center' })`);
      const freshPt = await page.evalJs(`(() => {
        const c = document.getElementById('home-bug-canvas');
        const ctx = c.getContext('2d');
        const { width, height } = c;
        const data = ctx.getImageData(0, 0, width, height).data;
        let seedX = -1, seedY = -1;
        for (let y = 10; y < height - 10 && seedX < 0; y += 2) {
          for (let x = 10; x < width - 10; x += 2) {
            if (data[(y * width + x) * 4 + 3] > 30) { seedX = x; seedY = y; break; }
          }
        }
        if (seedX < 0) return null;
        const r = c.getBoundingClientRect();
        return { x: r.left + (seedX / width) * r.width, y: r.top + (seedY / height) * r.height };
      })()`);

      if (freshPt) {
        await page.swipe([
          { x: freshPt.x - 16, y: freshPt.y - 12 },
          { x: freshPt.x, y: freshPt.y },
          { x: freshPt.x + 16, y: freshPt.y + 12 }
        ]);
        try {
          await page.waitFor(`document.getElementById('view-game')?.classList.contains('active')`, 900, 'enter #view-game');
          enteredGame = true;
        } catch {
          // Bug may have dropped out of frame mid-swipe; retry next spawn
        }
      }
    }
    assert(enteredGame, `${c.label}: swiping bug on #home-bug-canvas did not enter #view-game`);
    await page.assertNoOverflow(`${c.label} #view-game`);

    // Verify #btn-mute-sfx & #btn-pause-game aria-pressed toggles
    const muteBefore = await page.evalJs(`document.getElementById('btn-mute-sfx')?.getAttribute('aria-pressed')`);
    await page.click('#btn-mute-sfx');
    const muteAfter = await page.evalJs(`document.getElementById('btn-mute-sfx')?.getAttribute('aria-pressed')`);
    assert(muteBefore !== muteAfter, `${c.label}: #btn-mute-sfx aria-pressed did not toggle (${muteBefore} -> ${muteAfter})`);
    await page.click('#btn-mute-sfx');

    const pauseDisabledIdle = await page.evalJs(`document.getElementById('btn-pause-game')?.disabled`);
    assert(pauseDisabledIdle === true, `${c.label}: #btn-pause-game should be disabled before game starts`);

    await page.click('#btn-start-game');
    await page.waitFor(
      `document.getElementById('game-start-overlay')?.classList.contains('hidden') && !document.getElementById('btn-pause-game')?.disabled`,
      2000,
      `${c.label} game start`
    );

    const pauseBefore = await page.evalJs(`document.getElementById('btn-pause-game')?.getAttribute('aria-pressed')`);
    assert(pauseBefore === 'false', `${c.label}: #btn-pause-game initial aria-pressed should be false`);
    await page.click('#btn-pause-game');
    const pauseAfter = await page.evalJs(`document.getElementById('btn-pause-game')?.getAttribute('aria-pressed')`);
    assert(pauseAfter === 'true', `${c.label}: #btn-pause-game aria-pressed should toggle to true`);
    await page.click('#btn-pause-game');
    const pauseResumed = await page.evalJs(`document.getElementById('btn-pause-game')?.getAttribute('aria-pressed')`);
    assert(pauseResumed === 'false', `${c.label}: #btn-pause-game aria-pressed should toggle back to false`);

    // Return home and inspect #view-about -> .lang-grid
    await page.click('#btn-back');
    await page.waitFor(`document.getElementById('view-home')?.classList.contains('active')`, 1500, 'back to #view-home');
    await page.click('[data-view="about"]');
    await page.waitFor(`document.getElementById('view-about')?.classList.contains('active')`, 1500, 'open #view-about');

    const langGridInfo = await page.evalJs(`(() => {
      const grid = document.querySelector('#view-about .lang-grid');
      if (!grid) return null;
      const r = grid.getBoundingClientRect();
      const items = grid.querySelectorAll('.lang-item');
      const fills = Array.from(grid.querySelectorAll('.lang-meter-fill')).map((el) => el.getBoundingClientRect().width);
      return { visible: r.width > 0 && r.height > 0, count: items.length, fills };
    })()`, `${c.label} .lang-grid`);
    assert(langGridInfo && langGridInfo.visible, `${c.label}: .lang-grid in #view-about must be visible`);
    assert(langGridInfo.count >= 2, `${c.label}: expected >=2 .lang-item rows, got ${langGridInfo.count}`);
    assert(langGridInfo.fills.every((w) => w > 0), `${c.label}: .lang-meter-fill should have non-zero width`);
    await page.assertNoOverflow(`${c.label} #view-about`);

    console.log(`  PASS [Public] ${c.label}`);
  }
}

/** Flow 2 & 3: Admin 2-step PBKDF2 + TOTP login and authenticated dashboard interaction. */
async function runAdminFlowChecks(page, baseUrl, creds) {
  const adminUrl = `${baseUrl}/${creds.adminPath}`;

  // 1. Unauthenticated login page at mobile & desktop
  await page.setViewport(375, 667);
  await page.goto(adminUrl);
  await page.assertNoOverflow('Admin Login mobile 375x667');

  await page.setViewport(1024, 768);
  await page.assertNoOverflow('Admin Login desktop 1024x768');

  const hasLoginForm = await page.evalJs(`Boolean(document.getElementById('login-form') && document.getElementById('totp-code'))`);
  assert(hasLoginForm, 'Unauthenticated admin gate did not render #login-form');

  // Stage 1: Username + password without TOTP
  await page.fillInput('#login-user', creds.username);
  await page.fillInput('#login-pass', creds.password);
  await page.click('#login-form button[type="submit"]');
  await page.waitFor(
    `document.getElementById('auth-msg')?.textContent?.includes('Password verified')`,
    5000,
    'Stage 1 PBKDF2 password verification'
  );

  // Stage 2: RFC 6238 TOTP code -> sets session cookie & reloads into dashboard
  const totp = await generateTotpCode(creds.totpSecret, Date.now());
  await page.fillInput('#totp-code', totp);
  await page.waitForReload(() => page.click('#login-form button[type="submit"]'), 'Admin TOTP reload');
  console.log('  PASS [Admin] 2-step PBKDF2 + TOTP login & session cookie reload');

  // 2. Authenticated dashboard initial load (must have 0 runtime/TDZ errors)
  await page.waitFor(
    `document.querySelectorAll('#overview-cards .stat-card').length >= 4 && document.querySelectorAll('#languages-tbody tr').length >= 2`,
    5000,
    'Admin loadAll() populating #overview-cards and #languages-tbody'
  );

  const swatchInfo = await page.evalJs(`(() => {
    const bar = document.getElementById('theme-swatch-bar');
    if (!bar) return null;
    return {
      swatches: bar.querySelectorAll('.theme-swatch').length,
      label: bar.querySelector('.theme-swatch-label')?.textContent || ''
    };
  })()`, 'theme swatches');
  assert(swatchInfo && swatchInfo.swatches === 5, `Expected 5 theme swatches in #theme-swatch-bar, got ${swatchInfo?.swatches}`);
  await page.assertNoOverflow('Admin Dashboard desktop 1024x768');

  // Check mobile overflow on authenticated dashboard too
  await page.setViewport(375, 667);
  await page.assertNoOverflow('Admin Dashboard mobile 375x667');
  await page.setViewport(1024, 768);

  // 3. Tab switching across languages, scores, stats, profile
  await page.click('#tab-bar [data-tab="languages"]');
  await page.waitFor(
    `!document.getElementById('tab-languages')?.classList.contains('hidden') && document.getElementById('tab-profile')?.classList.contains('hidden')`,
    2000,
    'switch to languages tab'
  );

  // Submit language-form (create French)
  await page.fillInput('#language-form [name="code"]', 'fr');
  await page.fillInput('#language-form [name="proficiency"]', '70');
  await page.fillInput('#language-form [name="sort_order"]', '3');
  await page.fillInput('#language-form [name="name_fa"]', 'فرانسوی');
  await page.fillInput('#language-form [name="name_en"]', 'French');
  await page.fillInput('#language-form [name="level_fa"]', 'متوسط');
  await page.fillInput('#language-form [name="level_en"]', 'Intermediate');
  await page.click('#language-form button[type="submit"]');
  await page.waitFor(
    `document.getElementById('languages-tbody')?.textContent?.includes('French')`,
    5000,
    'language-form submit refreshes #languages-tbody'
  );

  await page.click('#tab-bar [data-tab="scores"]');
  await page.waitFor(
    `!document.getElementById('tab-scores')?.classList.contains('hidden') && document.querySelectorAll('#scores-tbody tr').length >= 1`,
    2000,
    'switch to scores tab'
  );

  await page.click('#tab-bar [data-tab="stats"]');
  await page.waitFor(
    `!document.getElementById('tab-stats')?.classList.contains('hidden') && document.querySelectorAll('#stats-cards .stat-card').length >= 4`,
    2000,
    'switch to stats tab'
  );

  await page.click('#tab-bar [data-tab="profile"]');
  await page.waitFor(`!document.getElementById('tab-profile')?.classList.contains('hidden')`, 2000, 'switch back to profile tab');

  // Switch theme to amber and submit profile-form
  await page.selectOption('#active-theme-select', 'amber');
  const updatedLabel = await page.evalJs(`document.querySelector('#theme-swatch-bar .theme-swatch-label')?.textContent || ''`);
  assert(updatedLabel.includes('Amber'), `Expected Amber swatch label, got "${updatedLabel}"`);
  await page.click('#profile-form button[type="submit"]');
  await page.waitFor(
    `document.getElementById('global-msg')?.textContent?.includes('Profile saved')`,
    5000,
    'profile-form submit confirmation'
  );

  // Confirm public SSR reflects admin updates (amber theme + French language)
  await page.goto(`${baseUrl}/en/`);
  const reflected = await page.evalJs(`({
    theme: document.documentElement.getAttribute('data-theme'),
    aboutText: document.getElementById('view-about')?.textContent || ''
  })`);
  assert(reflected.theme === 'amber', `Expected SSR data-theme="amber" after profile save, got "${reflected.theme}"`);
  assert(reflected.aboutText.includes('French'), 'Expected SSR #view-about to include newly created French language');

  console.log('  PASS [Admin] Dashboard loadAll, swatches, tab switching, language-form & profile-form');
}

async function main() {
  if (typeof WebSocket !== 'function') {
    console.error('FAIL: Global WebSocket API is required (Node 22+). Current Node:', process.version);
    process.exit(1);
  }

  const opts = parseCliArgs(process.argv.slice(2));
  const server = opts.wrangler ? await startWranglerServer(opts) : await startWorkerServer(opts);
  const browser = await launchBrowser();

  console.log(`Browser smoke target: ${server.baseUrl} (${opts.wrangler ? 'wrangler dev' : 'Worker SSR harness'})`);
  console.log(`Browser executable : ${browser.executable}`);

  try {
    const publicPage = await createPageController(browser.client);
    try {
      await runPublicPortfolioChecks(publicPage, server.baseUrl);
    } finally {
      await publicPage?.close();
    }

    if (server.adminCreds) {
      const adminPage = await createPageController(browser.client);
      try {
        await runAdminFlowChecks(adminPage, server.baseUrl, server.adminCreds);
      } finally {
        await adminPage.close();
      }
    } else {
      console.log('  SKIP [Admin] --wrangler mode without --admin-path/--admin-pass/--totp-secret');
    }

    console.log('PASS: All browser smoke checks passed with 0 runtime/console/overflow errors.');
  } finally {
    await browser.close();
    await server.close();
  }
}

main().catch((err) => {
  console.error('FAIL:', err?.stack || err);
  process.exit(1);
});
