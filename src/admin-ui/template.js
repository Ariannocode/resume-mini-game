import { THEME_PALETTES } from '../../site.config.js';
import { escapeHtml } from '../config/security.js';

function renderPadlockSvg() {
  return `<svg width="40" height="40" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="display:block;margin:0 auto 12px;">
    <rect x="5" y="1" width="6" height="2" fill="#76E4F7"/>
    <rect x="4" y="3" width="2" height="4" fill="#76E4F7"/>
    <rect x="10" y="3" width="2" height="4" fill="#76E4F7"/>
    <rect x="2" y="7" width="12" height="8" fill="#171C28" stroke="#76E4F7" stroke-width="2"/>
    <rect x="7" y="9" width="2" height="2" fill="#68F2A5"/>
    <rect x="7" y="11" width="2" height="2" fill="#68F2A5"/>
  </svg>`;
}

export function renderAdminHtml({ authenticated, username = '' }) {
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow" />
  <title>ADMIN LOGIN // Bug Ninja</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <style>
    :root {
      --bg: #0D111A; --surface: #171C28; --inset: #0D111A;
      --border: #2A3244; --mint: #68F2A5; --cyan: #76E4F7;
      --ink: #F3F6FA; --dim: #8D9DB6; --muted: #8D9DB6; --red: #F05252; --amber: #FCD34D;
    }
    * { box-sizing: border-box; border-radius: 0; }
    body {
      margin: 0;
      min-height: 100vh;
      background-color: var(--bg);
      background-image:
        linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px);
      background-size: 16px 16px;
      color: var(--ink);
      font-family: "Consolas", "Courier New", monospace;
      line-height: 1.5;
    }
    .wrap {
      width: min(1040px, 100%);
      margin: 0 auto;
      padding-block: max(16px, env(safe-area-inset-top)) max(24px, env(safe-area-inset-bottom));
      padding-inline: max(14px, env(safe-area-inset-left)) max(14px, env(safe-area-inset-right));
    }
    .login-shell {
      width: min(460px, 100%);
      margin: 0 auto;
      padding-block: max(20px, env(safe-area-inset-top)) max(24px, env(safe-area-inset-bottom));
      padding-inline: max(14px, env(safe-area-inset-left)) max(14px, env(safe-area-inset-right));
    }
    .box {
      background: var(--surface);
      border: 2px solid var(--border);
      box-shadow: 4px 4px 0 #05080f, inset 0 0 0 2px #1e2536;
      padding: 18px;
      margin-bottom: 16px;
    }
    .box-mint {
      border-color: var(--mint);
      box-shadow: 6px 6px 0 #05080f, 0 0 0 2px #0D111A, 0 0 0 4px rgba(104, 242, 165, 0.25);
    }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .grid-2 > * { min-width: 0; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .grid-3 > * { min-width: 0; }
    .btn {
      display: inline-block;
      text-decoration: none;
      padding: 9px 14px;
      border: 2px solid var(--border);
      background: var(--inset);
      color: var(--ink);
      font: inherit;
      font-size: 0.85rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      cursor: pointer;
      box-shadow: 3px 3px 0 #05080f;
    }
    .btn:hover { border-color: var(--cyan); color: var(--cyan); }
    .btn-primary { background: var(--mint); color: #0D111A; border-color: var(--mint); width: 100%; font-size: 0.95rem; padding: 12px; }
    .btn-primary:hover { background: #85f7b8; color: #0D111A; border-color: #85f7b8; }
    .btn-save { background: var(--mint); color: #0D111A; border-color: var(--mint); }
    .btn-save:hover { background: #85f7b8; color: #0D111A; border-color: #85f7b8; }
    .btn-danger { border-color: var(--red); color: var(--red); }
    .btn-danger:hover { background: var(--red); color: #0D111A; border-color: var(--red); }
    .btn-mini { padding: 6px 10px; font-size: 0.78rem; }
    .btn-tab.active { background: var(--mint); color: #0D111A; border-color: var(--mint); }
    input, textarea, select {
      width: 100%;
      padding: 10px;
      background: var(--inset);
      color: var(--ink);
      border: 2px solid var(--border);
      font: inherit;
      font-size: 0.9rem;
    }
    input:focus, textarea:focus, select:focus { outline: none; border-color: var(--cyan); }
    label { display: block; font-size: 0.75rem; color: var(--cyan); letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 5px; }
    .field { margin-bottom: 12px; }
    .msg { color: var(--amber); min-height: 1.3em; font-size: 0.85rem; margin: 10px 0 0; }
    .hidden { display: none !important; }
    .login-title { text-align: center; margin: 0 0 18px; font-size: 1.25rem; letter-spacing: 0.12em; color: var(--ink); }
    .restricted-foot { text-align: center; margin-top: 16px; padding-top: 12px; border-top: 2px solid var(--border); color: var(--dim); font-size: 0.75rem; letter-spacing: 0.14em; }
    .table-scroll { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
    table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
    th, td { text-align: left; padding: 8px; border-bottom: 1px solid var(--border); vertical-align: top; }
    th { color: var(--cyan); text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.06em; white-space: nowrap; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; margin-bottom: 14px; }
    .overview-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
    .stat-card { background: var(--inset); border: 2px solid var(--border); padding: 12px; }
    .stat-card span { font-size: 0.75rem; color: var(--dim); text-transform: uppercase; }
    .stat-card strong { display: block; font-size: 1.4rem; color: var(--mint); margin-top: 4px; }
    .seo-links-box { margin-top: 18px; padding-top: 14px; border-top: 2px solid var(--border); }
    .seo-links-title { font-size: 0.75rem; color: var(--cyan); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 10px; }
    .prof-wrap { display: flex; align-items: center; gap: 8px; min-width: 120px; }
    .prof-bar { flex: 1; height: 10px; background: var(--inset); border: 1px solid var(--border); }
    .prof-fill { display: block; height: 100%; background: repeating-linear-gradient(to right, var(--mint) 0 6px, var(--inset) 6px 8px); }
    .prof-pct { font-size: 0.75rem; color: var(--mint); min-width: 34px; text-align: right; }
    .rank-badge { font-weight: 700; color: var(--dim); }
    .rank-top-1 { color: var(--mint); }
    .rank-top-2 { color: var(--cyan); }
    .rank-top-3 { color: var(--amber); }
    .theme-swatch-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px; }
    .theme-swatch { width: 18px; height: 18px; border: 2px solid var(--border); display: inline-block; }
    .theme-swatch-label { font-size: 0.72rem; color: var(--dim); letter-spacing: 0.06em; margin-left: 4px; }
    @media (max-width: 720px) {
      .grid-2, .grid-3 { grid-template-columns: 1fr; }
      .overview-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 600px) {
      input, textarea, select { font-size: 16px; }
    }
    @media (max-width: 480px) {
      .box { padding: 14px; }
      .btn { padding: 8px 10px; font-size: 0.8rem; }
      #tab-bar { gap: 8px; }
      #tab-bar .btn-tab { flex: 1 1 calc(50% - 8px); text-align: center; }
      .stats-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  ${
    !authenticated
      ? `
  <div class="login-shell">
    <div style="margin-bottom:16px;">
      <a class="btn" href="/">&lt; BACK</a>
    </div>
    <div class="box box-mint">
      ${renderPadlockSvg()}
      <h1 class="login-title">ADMIN LOGIN</h1>
      <form id="login-form">
        <div class="field">
          <label for="login-user">USERNAME</label>
          <input id="login-user" value="admin" required autocomplete="username" />
        </div>
        <div class="field">
          <label for="login-pass">PASSWORD</label>
          <input id="login-pass" type="password" required autocomplete="current-password" />
        </div>
        <div class="field">
          <label for="totp-code">6-DIGIT TOTP</label>
          <input id="totp-code" inputmode="numeric" maxlength="7" placeholder="000 000" autocomplete="one-time-code" />
        </div>
        <button class="btn btn-primary" type="submit">AUTHENTICATE</button>
      </form>
      <p class="msg" id="auth-msg" role="status"></p>
      <div class="restricted-foot">RESTRICTED ACCESS</div>
    </div>
  </div>`
      : `
  <div class="wrap">
    <div class="box box-mint row">
      <div>
        <strong style="color:var(--mint)">[ADMIN CONSOLE]</strong>
        <span style="color:var(--cyan)">// BUG NINJA PORTFOLIO</span>
      </div>
      <div class="row">
        <a class="btn" href="/" target="_blank" rel="noopener noreferrer">&lt; PUBLIC SITE</a>
        <span style="color:var(--mint)">OPERATOR: ${escapeHtml(username)}</span>
        <button class="btn btn-danger" id="btn-logout">LOGOUT</button>
      </div>
    </div>

    <div class="box row" id="tab-bar">
      <button class="btn btn-tab active" data-tab="profile">PROFILE &amp; SEO</button>
      <button class="btn btn-tab" data-tab="resume">RESUME</button>
      <button class="btn btn-tab" data-tab="languages">LANGUAGES</button>
      <button class="btn btn-tab" data-tab="projects">PROJECTS</button>
      <button class="btn btn-tab" data-tab="links">LINKS</button>
      <button class="btn btn-tab" data-tab="scores">LEADERBOARD</button>
      <button class="btn btn-tab" data-tab="stats">VISITS &amp; AUDIT</button>
      <span class="msg" id="global-msg"></span>
    </div>

    <section id="tab-profile" class="box tab-pane">
      <div class="overview-grid" id="overview-cards"></div>
      <h3>Site Profile &amp; SEO Metadata</h3>
      <form id="profile-form" class="grid-2">
        <div class="field" style="grid-column:1 / -1;">
          <label>Profile Photo (Auto-compressed 180x180 &amp; auto-saved, or leave empty for pixel avatar)</label>
          <div class="row" style="justify-content:flex-start;gap:14px;">
            <img id="avatar-preview" alt="Profile Preview" style="width:76px;height:76px;object-fit:cover;border:2px solid var(--mint);background:var(--inset);display:none;" />
            <div style="flex:1;min-width:200px;">
              <input type="file" id="avatar-file" accept="image/*" style="margin-bottom:8px;" />
              <div class="row" style="justify-content:flex-start;gap:8px;">
                <input name="avatar_data" id="avatar-data-input" placeholder="https://... or uploaded image data" style="flex:1;" />
                <button type="button" class="btn btn-danger" id="avatar-clear-btn">Clear Photo</button>
              </div>
              <p class="msg" id="avatar-status" style="margin-top:6px;"></p>
            </div>
          </div>
        </div>
        <div class="field"><label>Display Name (FA)</label><input name="display_name_fa" required /></div>
        <div class="field"><label>Display Name (EN)</label><input name="display_name_en" required /></div>
        <div class="field"><label>Headline (FA)</label><input name="headline_fa" /></div>
        <div class="field"><label>Headline (EN)</label><input name="headline_en" /></div>
        <div class="field"><label>Bio (FA)</label><textarea name="bio_fa" rows="5"></textarea></div>
        <div class="field"><label>Bio (EN)</label><textarea name="bio_en" rows="5"></textarea></div>
        <div class="field"><label>Now Status (FA)</label><input name="now_status_fa" /></div>
        <div class="field"><label>Now Status (EN)</label><input name="now_status_en" /></div>
        <div class="field"><label>SEO Keywords (FA)</label><input name="seo_keywords_fa" /></div>
        <div class="field"><label>SEO Keywords (EN)</label><input name="seo_keywords_en" /></div>
        <div class="field">
          <label>Default Visual Theme</label>
          <select name="active_theme" id="active-theme-select">
            ${Object.values(THEME_PALETTES)
              .map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.label)}</option>`)
              .join('')}
          </select>
          <div id="theme-swatch-bar" class="theme-swatch-bar" aria-hidden="true"></div>
        </div>
        <div class="field" style="display:flex;align-items:flex-end;">
          <button class="btn btn-save" type="submit">SAVE PROFILE &amp; PURGE CACHE</button>
        </div>
      </form>
      <div class="seo-links-box">
        <div class="seo-links-title">SEO &amp; Discovery Endpoints (Read-Only)</div>
        <div class="row" style="justify-content:flex-start;gap:8px;">
          <a class="btn btn-mini" href="/fa/" target="_blank" rel="noopener noreferrer">/fa/</a>
          <a class="btn btn-mini" href="/en/" target="_blank" rel="noopener noreferrer">/en/</a>
          <a class="btn btn-mini" href="/sitemap.xml" target="_blank" rel="noopener noreferrer">/sitemap.xml</a>
          <a class="btn btn-mini" href="/llms.txt" target="_blank" rel="noopener noreferrer">/llms.txt</a>
          <a class="btn btn-mini" href="/og-card.svg" target="_blank" rel="noopener noreferrer">/og-card.svg</a>
          <a class="btn btn-mini" href="/robots.txt" target="_blank" rel="noopener noreferrer">/robots.txt</a>
        </div>
      </div>
    </section>

    <section id="tab-resume" class="box tab-pane hidden">
      <h3>Manage Resume Entries</h3>
      <form id="resume-form" class="grid-2" style="margin-bottom:16px;">
        <input type="hidden" name="id" />
        <div class="field">
          <label>Section</label>
          <select name="section_type"><option value="experience">Experience</option><option value="education">Education</option><option value="skill">Skill</option></select>
        </div>
        <div class="field"><label>Period / Tag</label><input name="period_label" placeholder="2024 - Present" /></div>
        <div class="field"><label>Title (FA)</label><input name="title_fa" required /></div>
        <div class="field"><label>Title (EN)</label><input name="title_en" required /></div>
        <div class="field"><label>Subtitle (FA)</label><input name="subtitle_fa" /></div>
        <div class="field"><label>Subtitle (EN)</label><input name="subtitle_en" /></div>
        <div class="field"><label>Body (FA)</label><textarea name="body_fa" rows="2"></textarea></div>
        <div class="field"><label>Body (EN)</label><textarea name="body_en" rows="2"></textarea></div>
        <div class="field"><label>Sort Order</label><input name="sort_order" type="number" value="0" /></div>
        <div class="field row" style="align-items:flex-end;">
          <button class="btn btn-save" type="submit">SAVE ENTRY</button>
          <button class="btn" type="button" id="resume-reset">CLEAR</button>
        </div>
      </form>
      <div class="table-scroll"><table><thead><tr><th>Type</th><th>Title (EN / FA)</th><th>Period</th><th>Actions</th></tr></thead><tbody id="resume-tbody"></tbody></table></div>
    </section>

    <section id="tab-languages" class="box tab-pane hidden">
      <h3>Manage Spoken Languages (About Me)</h3>
      <form id="language-form" class="grid-3" style="margin-bottom:16px;">
        <input type="hidden" name="id" />
        <div class="field"><label>Code (2-10 chars)</label><input name="code" minlength="2" maxlength="10" placeholder="fa / en / de" required /></div>
        <div class="field"><label>Proficiency (0-100)</label><input name="proficiency" type="number" min="0" max="100" value="100" required /></div>
        <div class="field"><label>Sort Order</label><input name="sort_order" type="number" value="0" /></div>
        <div class="field"><label>Name (FA)</label><input name="name_fa" placeholder="فارسی" required /></div>
        <div class="field"><label>Name (EN)</label><input name="name_en" placeholder="Persian (Farsi)" required /></div>
        <div class="field"><label>Level (FA)</label><input name="level_fa" placeholder="زبان مادری" required /></div>
        <div class="field"><label>Level (EN)</label><input name="level_en" placeholder="Native" required /></div>
        <div class="field row" style="grid-column: 1 / -1; justify-content: flex-start;">
          <button class="btn btn-save" type="submit">SAVE LANGUAGE</button>
          <button class="btn" type="button" id="language-reset">RESET</button>
        </div>
      </form>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Code</th><th>Name (EN / FA)</th><th>Level (EN / FA)</th><th>Proficiency</th><th>Order</th><th>Actions</th></tr></thead>
          <tbody id="languages-tbody"></tbody>
        </table>
      </div>
    </section>

    <section id="tab-projects" class="box tab-pane hidden">
      <h3>Manage Active Projects</h3>
      <form id="project-form" class="grid-2" style="margin-bottom:16px;">
        <input type="hidden" name="id" />
        <div class="field"><label>URL Slug (a-z, 0-9, -)</label><input name="slug" required /></div>
        <div class="field"><label>Tech Stack (comma separated)</label><input name="tech_stack" placeholder="Cloudflare, D1, Canvas" /></div>
        <div class="field"><label>Title (FA)</label><input name="title_fa" required /></div>
        <div class="field"><label>Title (EN)</label><input name="title_en" required /></div>
        <div class="field"><label>Summary (FA)</label><input name="summary_fa" required /></div>
        <div class="field"><label>Summary (EN)</label><input name="summary_en" required /></div>
        <div class="field"><label>Description (FA)</label><textarea name="description_fa" rows="2"></textarea></div>
        <div class="field"><label>Description (EN)</label><textarea name="description_en" rows="2"></textarea></div>
        <div class="field"><label>Repo URL</label><input name="repo_url" placeholder="https://github.com/..." /></div>
        <div class="field"><label>Live URL</label><input name="live_url" placeholder="https://..." /></div>
        <div class="field"><label>Sort Order</label><input name="sort_order" type="number" value="0" /></div>
        <div class="field row" style="align-items:flex-end;">
          <label><input type="checkbox" name="is_featured" style="width:auto;" /> Featured</label>
          <button class="btn btn-save" type="submit">SAVE PROJECT</button>
          <button class="btn" type="button" id="project-reset">CLEAR</button>
        </div>
      </form>
      <div class="table-scroll"><table><thead><tr><th>Slug</th><th>Title</th><th>Featured</th><th>Actions</th></tr></thead><tbody id="project-tbody"></tbody></table></div>
    </section>

    <section id="tab-links" class="box tab-pane hidden">
      <h3>Manage Let's Connect Links</h3>
      <form id="link-form" class="grid-2" style="margin-bottom:16px;">
        <input type="hidden" name="id" />
        <div class="field"><label>Platform</label><input name="platform" placeholder="github / telegram / instagram / email" required /></div>
        <div class="field"><label>Icon Key</label><select name="icon_key"><option value="github">github</option><option value="telegram">telegram</option><option value="instagram">instagram</option><option value="email">email</option></select></div>
        <div class="field"><label>Label (FA)</label><input name="label_fa" required /></div>
        <div class="field"><label>Label (EN)</label><input name="label_en" required /></div>
        <div class="field"><label>URL (https:// or mailto:)</label><input name="url" required /></div>
        <div class="field row" style="align-items:flex-end;">
          <input name="sort_order" type="number" value="0" style="width:90px" />
          <button class="btn btn-save" type="submit">SAVE LINK</button>
          <button class="btn" type="button" id="link-reset">CLEAR</button>
        </div>
      </form>
      <div class="table-scroll"><table><thead><tr><th>Platform</th><th>Label</th><th>URL</th><th>Actions</th></tr></thead><tbody id="link-tbody"></tbody></table></div>
    </section>

    <section id="tab-scores" class="box tab-pane hidden">
      <h3>Bug Ninja Leaderboard (All Participants &amp; Manual Entry)</h3>
      <form id="score-admin-form" class="grid-3">
        <input type="hidden" name="id" />
        <div class="field"><label>Player Name</label><input name="player_name" maxlength="20" required /></div>
        <div class="field"><label>Score</label><input name="score" type="number" min="0" max="50000" required /></div>
        <div class="field"><label>Wave</label><input name="wave_reached" type="number" min="1" max="100" value="1" /></div>
        <div class="field"><label>Bugs Sliced</label><input name="threats_blocked" type="number" min="0" max="5000" value="0" /></div>
        <div class="field"><label>Max Combo</label><input name="max_combo" type="number" min="0" max="500" value="0" /></div>
        <div class="field"><label>Lang</label><select name="client_lang"><option value="fa">fa</option><option value="en">en</option></select></div>
        <div class="row" style="grid-column: 1 / -1">
          <button class="btn btn-save" type="submit">SAVE SCORE</button>
          <button class="btn" type="button" id="score-reset">CLEAR</button>
        </div>
      </form>
      <div class="row" style="justify-content: space-between; align-items: center; margin: 14px 0 10px;">
        <div class="row" style="align-items: center;">
          <input id="scores-search" type="text" placeholder="Search player..." style="max-width: 220px;" />
          <button class="btn" type="button" id="scores-search-btn">SEARCH</button>
          <span id="scores-count" style="font-size: 0.8rem; color: var(--cyan);"></span>
        </div>
        <div class="row">
          <button class="btn" type="button" id="scores-prev">PREV</button>
          <button class="btn" type="button" id="scores-next">NEXT</button>
        </div>
      </div>
      <div class="table-scroll"><table><thead><tr><th>#</th><th>Player</th><th>Score</th><th>Wave</th><th>Bugs</th><th>Combo</th><th>Lang</th><th>Device</th><th>Actions</th></tr></thead><tbody id="scores-tbody"></tbody></table></div>
    </section>

    <section id="tab-stats" class="box tab-pane hidden">
      <h3>Visit Statistics &amp; Security Audit Logs</h3>
      <div class="stats-grid" id="stats-cards"></div>
      <div class="grid-2">
        <div><h4>Top Visited Paths</h4><div class="table-scroll"><table><thead><tr><th>Path</th><th>Hits</th></tr></thead><tbody id="paths-tbody"></tbody></table></div></div>
        <div><h4>Recent Audit Logs</h4><div class="table-scroll"><table><thead><tr><th>Time</th><th>Action</th><th>Status</th><th>IP</th></tr></thead><tbody id="audit-tbody"></tbody></table></div></div>
      </div>
    </section>
  </div>`
  }

  <script>
    const authenticated = ${authenticated ? 'true' : 'false'};
    const esc = (s) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    const api = async (url, opts = {}) => {
      const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
        ...opts
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error(data.error || 'Request failed');
        err.status = res.status;
        throw err;
      }
      return data;
    };

    if (!authenticated) {
      let challengeToken = '';
      let challengeKey = '';
      let isSubmitting = false;
      const msg = document.getElementById('auth-msg');
      const loginForm = document.getElementById('login-form');
      const userEl = document.getElementById('login-user');
      const passEl = document.getElementById('login-pass');
      const totpEl = document.getElementById('totp-code');
      const submitBtn = loginForm?.querySelector('button[type="submit"]');
      const origBtnText = submitBtn ? submitBtn.textContent : 'AUTHENTICATE';

      const resetChallenge = () => {
        challengeToken = '';
        challengeKey = '';
      };
      const onCredentialInput = () => {
        resetChallenge();
        if (msg) msg.textContent = '';
      };
      userEl?.addEventListener('input', onCredentialInput);
      passEl?.addEventListener('input', onCredentialInput);

      loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        const username = (userEl?.value || '').trim();
        if (userEl && userEl.value !== username) userEl.value = username;
        const password = passEl?.value || '';
        const code = (totpEl?.value || '').replace(/\\s+/g, '');

        if (!username || !password) {
          if (msg) msg.textContent = 'Username and password are required.';
          return;
        }

        const credKey = username + ':' + password;
        isSubmitting = true;
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'AUTHENTICATING...';
        }
        if (msg) msg.textContent = 'Authenticating...';

        let stage = 'login';
        try {
          if (!challengeToken || challengeKey !== credKey) {
            resetChallenge();
            const d = await api('/api/admin/login', {
              method: 'POST',
              body: JSON.stringify({ username, password })
            });
            challengeToken = d.challengeToken || '';
            challengeKey = credKey;
          }

          if (!code) {
            if (msg) msg.textContent = 'Password verified. Enter your 6-digit TOTP code.';
            totpEl?.focus?.();
            return;
          }

          stage = 'totp';
          await api('/api/admin/verify-totp', {
            method: 'POST',
            body: JSON.stringify({ challengeToken, code })
          });
          if (msg) msg.textContent = 'Authenticated.';
          window.location.reload();
        } catch (err) {
          if (stage === 'totp' && err?.status === 401) {
            resetChallenge();
          }
          if (msg) msg.textContent = err?.message || 'Authentication failed';
        } finally {
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origBtnText;
          }
        }
      });
    } else {
      const globalMsg = document.getElementById('global-msg');
      const notify = (t) => {
        if (!globalMsg) return;
        globalMsg.textContent = t;
        setTimeout(() => {
          if (globalMsg.textContent === t) globalMsg.textContent = '';
        }, 3000);
      };
      const resetFormWithId = (form) => {
        if (!form) return;
        form.reset();
        if (form.elements?.id) form.elements.id.value = '';
      };

      document.getElementById('btn-logout')?.addEventListener('click', async () => {
        try {
          await api('/api/admin/logout', { method: 'POST' });
          window.location.reload();
        } catch (err) {
          notify(err?.message || 'Error');
        }
      });

      document.getElementById('tab-bar')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tab]');
        if (!btn) return;
        document.querySelectorAll('.btn-tab').forEach((b) => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('hidden', p.id !== 'tab-' + btn.dataset.tab));
      });

      let state = {};
      const avatarInput = document.getElementById('avatar-data-input');
      const avatarPreview = document.getElementById('avatar-preview');
      const avatarStatus = document.getElementById('avatar-status');
      const setAvatarStatus = (txt) => { if (avatarStatus) avatarStatus.textContent = txt; };

      const syncAvatarPreview = () => {
        if (!avatarPreview) return;
        const val = (avatarInput?.value || '').trim();
        if (val && (val.startsWith('data:image/') || val.startsWith('https://'))) {
          avatarPreview.src = val;
          avatarPreview.style.display = 'block';
        } else {
          avatarPreview.removeAttribute('src');
          avatarPreview.style.display = 'none';
        }
      };

      const saveProfileForm = async () => {
        const formEl = document.getElementById('profile-form');
        const body = Object.fromEntries(new FormData(formEl));
        await api('/api/admin/profile', { method: 'PUT', body: JSON.stringify(body) });
      };

      avatarInput?.addEventListener('input', syncAvatarPreview);
      document.getElementById('avatar-clear-btn')?.addEventListener('click', async () => {
        if (avatarInput) avatarInput.value = '';
        const f = document.getElementById('avatar-file');
        if (f) f.value = '';
        syncAvatarPreview();
        try {
          setAvatarStatus('Clearing photo...');
          await saveProfileForm();
          setAvatarStatus('Photo cleared & saved (pixel avatar restored).');
          notify('Photo cleared & KV cache purged.');
        } catch (err) {
          setAvatarStatus('Error: ' + (err?.message || 'Error'));
        }
      });

      document.getElementById('avatar-file')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setAvatarStatus('Compressing ' + file.name + '...');
        try {
          const size = 180;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');

          if (typeof createImageBitmap === 'function') {
            const bmp = await createImageBitmap(file);
            const minSide = Math.min(bmp.width, bmp.height);
            const sx = (bmp.width - minSide) / 2;
            const sy = (bmp.height - minSide) / 2;
            ctx.drawImage(bmp, sx, sy, minSide, minSide, 0, 0, size, size);
            bmp.close?.();
          } else {
            const dataRaw = await new Promise((resolve, reject) => {
              const r = new FileReader();
              r.onload = () => resolve(String(r.result || ''));
              r.onerror = () => reject(new Error('Failed to read image file'));
              r.readAsDataURL(file);
            });
            await new Promise((resolve, reject) => {
              const img = new Image();
              img.onload = () => {
                const minSide = Math.min(img.width, img.height);
                const sx = (img.width - minSide) / 2;
                const sy = (img.height - minSide) / 2;
                ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
                resolve();
              };
              img.onerror = () => reject(new Error('Unsupported image format'));
              img.src = dataRaw;
            });
          }

          let dataUrl = canvas.toDataURL('image/webp', 0.84);
          if (!dataUrl.startsWith('data:image/webp')) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.84);
          }
          if (avatarInput) avatarInput.value = dataUrl;
          syncAvatarPreview();
          setAvatarStatus('Uploading & saving (' + Math.round(dataUrl.length / 1024) + ' KB)...');
          await saveProfileForm();
          setAvatarStatus('Photo saved & live on site!');
          notify('Profile photo saved & KV cache purged.');
        } catch (err) {
          setAvatarStatus('Upload error: ' + (err?.message || 'Could not process image'));
        }
      });

      let scoresPage = { limit: 200, offset: 0, total: 0, q: '' };

      const loadScores = async (offset = scoresPage.offset) => {
        const params = new URLSearchParams({
          limit: String(scoresPage.limit),
          offset: String(Math.max(0, offset))
        });
        if (scoresPage.q) params.set('q', scoresPage.q);
        const res = await api('/api/admin/scores?' + params.toString());
        state.scores = res.scores || [];
        scoresPage.offset = res.offset || 0;
        scoresPage.total = res.total ?? state.scores.length;
        renderScores();
      };

      const THEME_PALETTES_CLIENT = ${JSON.stringify(THEME_PALETTES)};
      const themeSelectEl = document.getElementById('active-theme-select');
      const themeSwatchBar = document.getElementById('theme-swatch-bar');
      const syncThemeSwatches = () => {
        if (!themeSwatchBar) return;
        const key = themeSelectEl?.value || 'cyber';
        const pal = THEME_PALETTES_CLIENT[key] || THEME_PALETTES_CLIENT.cyber;
        themeSwatchBar.innerHTML =
          [pal.bg, pal.surface, pal.primary, pal.secondary, pal.danger]
            .map((c) => '<span class="theme-swatch" style="background:' + esc(c) + '"></span>')
            .join('') +
          '<span class="theme-swatch-label">' + esc(pal.label) + '</span>';
      };
      themeSelectEl?.addEventListener('change', syncThemeSwatches);
      syncThemeSwatches();

      const loadAll = async () => {
        state = await api('/api/admin/bootstrap');
        scoresPage.offset = 0;
        scoresPage.total = state.scoresTotal ?? (state.scores || []).length;
        const pf = document.getElementById('profile-form');
        if (pf && state.profile) {
          for (const [k, v] of Object.entries(state.profile)) {
            if (pf.elements?.[k]) pf.elements[k].value = v ?? '';
          }
          if (pf.elements?.active_theme && !THEME_PALETTES_CLIENT[pf.elements.active_theme.value]) {
            pf.elements.active_theme.value = 'cyber';
          }
          syncAvatarPreview();
          syncThemeSwatches();
        }
        renderOverview();
        renderResume();
        renderLanguages();
        renderProjects();
        renderLinks();
        renderScores();
        renderStats();
      };

      function renderOverview() {
        const el = document.getElementById('overview-cards');
        if (!el) return;
        const langCount = (state.languages || []).length;
        const projCount = (state.projects || []).length;
        const resumeCount = (state.resume || []).length;
        const playerCount = state.scoresTotal ?? (state.scores || []).length;
        el.innerHTML =
          \`<div class="stat-card"><span>Languages</span><strong>\${langCount}</strong></div>\` +
          \`<div class="stat-card"><span>Projects</span><strong>\${projCount}</strong></div>\` +
          \`<div class="stat-card"><span>Resume Entries</span><strong>\${resumeCount}</strong></div>\` +
          \`<div class="stat-card"><span>Recorded Players</span><strong>\${playerCount}</strong></div>\`;
      }

      function renderResume() {
        const tb = document.getElementById('resume-tbody');
        if (!tb) return;
        tb.innerHTML = (state.resume || []).map((r) => \`<tr><td>\${esc(r.section_type)}</td><td>\${esc(r.title_en)} / \${esc(r.title_fa)}</td><td>\${esc(r.period_label)}</td><td><button class="btn" onclick="editResume(\${r.id})">Edit</button> <button class="btn btn-danger" onclick="delItem('resume',\${r.id})">Del</button></td></tr>\`).join('');
      }
      function renderLanguages() {
        const tb = document.getElementById('languages-tbody');
        if (!tb) return;
        const list = state.languages || [];
        if (!list.length) {
          tb.innerHTML = '<tr><td colspan="6" style="color:var(--dim);">No languages configured yet.</td></tr>';
          return;
        }
        tb.innerHTML = list.map((l) => {
          const pct = Math.max(0, Math.min(100, Number(l.proficiency ?? 100)));
          return \`<tr><td><strong style="color:var(--cyan)">\${esc(String(l.code || '').toUpperCase())}</strong></td><td>\${esc(l.name_en)} / \${esc(l.name_fa)}</td><td>\${esc(l.level_en)} / \${esc(l.level_fa)}</td><td><div class="prof-wrap"><div class="prof-bar"><span class="prof-fill" style="width:\${pct}%"></span></div><span class="prof-pct">\${pct}%</span></div></td><td>\${Number(l.sort_order ?? 0)}</td><td><button class="btn" onclick="editLanguage(\${l.id})">Edit</button> <button class="btn btn-danger" onclick="delItem('languages',\${l.id})">Del</button></td></tr>\`;
        }).join('');
      }
      function renderProjects() {
        const tb = document.getElementById('project-tbody');
        if (!tb) return;
        tb.innerHTML = (state.projects || []).map((p) => \`<tr><td>\${esc(p.slug)}</td><td>\${esc(p.title_en)}</td><td>\${p.is_featured ? '★' : '-'}</td><td><button class="btn" onclick="editProject(\${p.id})">Edit</button> <button class="btn btn-danger" onclick="delItem('projects',\${p.id})">Del</button></td></tr>\`).join('');
      }
      function renderLinks() {
        const tb = document.getElementById('link-tbody');
        if (!tb) return;
        tb.innerHTML = (state.links || []).map((l) => \`<tr><td>\${esc(l.platform)}</td><td>\${esc(l.label_en)}</td><td>\${esc(l.url)}</td><td><button class="btn" onclick="editLink(\${l.id})">Edit</button> <button class="btn btn-danger" onclick="delItem('links',\${l.id})">Del</button></td></tr>\`).join('');
      }
      function renderScores() {
        const tb = document.getElementById('scores-tbody');
        if (!tb) return;
        const list = state.scores || [];
        tb.innerHTML = list.map((s, i) => {
          const rankNum = scoresPage.offset + i + 1;
          const rankLabel = '#' + String(rankNum).padStart(2, '0');
          const rankCls = rankNum <= 3 ? \`rank-badge rank-top-\${rankNum}\` : 'rank-badge';
          return \`<tr><td><span class="\${rankCls}">\${rankLabel}</span></td><td>\${esc(s.player_name)}</td><td>\${s.score}</td><td>\${s.wave_reached ?? 1}</td><td>\${s.threats_blocked ?? 0}</td><td>\${s.max_combo ?? 0}</td><td>\${esc(s.client_lang)}</td><td>\${s.device_hash ? esc(String(s.device_hash).slice(0, 8)) : 'manual'}</td><td><button class="btn" onclick="editScore(\${s.id})">Edit</button> <button class="btn btn-danger" onclick="delItem('scores',\${s.id})">Remove</button></td></tr>\`;
        }).join('');
        const countEl = document.getElementById('scores-count');
        if (countEl) {
          const start = list.length ? scoresPage.offset + 1 : 0;
          const end = scoresPage.offset + list.length;
          const range = list.length ? \`#\${String(start).padStart(2, '0')}-#\${String(end).padStart(2, '0')}\` : '0';
          countEl.textContent = \`Total Recorded Players: \${scoresPage.total} (Showing \${range})\`;
        }
        const prevBtn = document.getElementById('scores-prev');
        const nextBtn = document.getElementById('scores-next');
        if (prevBtn) prevBtn.disabled = scoresPage.offset <= 0;
        if (nextBtn) nextBtn.disabled = scoresPage.offset + list.length >= scoresPage.total;
      }
      function renderStats() {
        const stats = state.stats || {};
        const sum = stats.summary || {};
        const langCount = (state.languages || []).length;
        const playerCount = state.scoresTotal ?? (state.scores || []).length;
        const statsCards = document.getElementById('stats-cards');
        if (statsCards) {
          statsCards.innerHTML =
            \`<div class="stat-card"><span>Total Visits</span><strong>\${sum.total_visits || 0}</strong></div>\` +
            \`<div class="stat-card"><span>Unique Daily</span><strong>\${sum.unique_daily_visitors || 0}</strong></div>\` +
            \`<div class="stat-card"><span>FA / EN</span><strong>\${sum.fa_visits || 0} / \${sum.en_visits || 0}</strong></div>\` +
            \`<div class="stat-card"><span>Languages</span><strong>\${langCount}</strong></div>\` +
            \`<div class="stat-card"><span>Recorded Players</span><strong>\${playerCount}</strong></div>\`;
        }
        const pathsTb = document.getElementById('paths-tbody');
        if (pathsTb) {
          pathsTb.innerHTML = (stats.topPaths || []).map((p) => \`<tr><td>\${esc(p.path)}</td><td>\${p.hits}</td></tr>\`).join('');
        }
        const auditTb = document.getElementById('audit-tbody');
        if (auditTb) {
          auditTb.innerHTML = (state.auditLogs || []).map((a) => \`<tr><td>\${esc(a.created_at)}</td><td>\${esc(a.action)}</td><td>\${esc(a.status)}</td><td>\${esc(a.ip_address)}</td></tr>\`).join('');
        }
      }

      window.delItem = async (type, id) => {
        try {
          await api(\`/api/admin/\${type}/\${id}\`, { method: 'DELETE' });
          notify('Deleted.');
          if (type === 'scores') {
            await loadScores(scoresPage.offset);
            renderOverview();
          } else {
            await loadAll();
          }
        } catch (err) {
          notify(err?.message || 'Error');
        }
      };
      window.editResume = (id) => {
        const item = (state.resume || []).find((x) => x.id === id);
        if (!item) return;
        const f = document.getElementById('resume-form');
        if (!f) return;
        for (const [k, v] of Object.entries(item)) if (f.elements?.[k]) f.elements[k].value = v ?? '';
      };
      window.editLanguage = (id) => {
        const item = (state.languages || []).find((x) => x.id === id);
        if (!item) return;
        const f = document.getElementById('language-form');
        if (!f) return;
        for (const [k, v] of Object.entries(item)) if (f.elements?.[k]) f.elements[k].value = v ?? '';
      };
      window.editProject = (id) => {
        const item = (state.projects || []).find((x) => x.id === id);
        if (!item) return;
        const f = document.getElementById('project-form');
        if (!f) return;
        for (const [k, v] of Object.entries(item)) {
          if (k === 'tech_stack' || k === 'tech_stack_list' || k === 'is_featured') continue;
          if (f.elements?.[k]) f.elements[k].value = v ?? '';
        }
        if (f.elements?.is_featured) {
          f.elements.is_featured.checked = Boolean(item.is_featured);
        }
        if (f.elements?.tech_stack) {
          let list = Array.isArray(item.tech_stack_list) ? item.tech_stack_list : null;
          if (!list && typeof item.tech_stack === 'string') {
            try {
              const parsed = JSON.parse(item.tech_stack);
              if (Array.isArray(parsed)) list = parsed;
            } catch {}
          }
          f.elements.tech_stack.value = list ? list.join(', ') : String(item.tech_stack ?? '');
        }
      };
      window.editLink = (id) => {
        const item = (state.links || []).find((x) => x.id === id);
        if (!item) return;
        const f = document.getElementById('link-form');
        if (!f) return;
        for (const [k, v] of Object.entries(item)) if (f.elements?.[k]) f.elements[k].value = v ?? '';
      };
      window.editScore = (id) => {
        const item = (state.scores || []).find((x) => x.id === id);
        if (!item) return;
        const f = document.getElementById('score-admin-form');
        if (!f) return;
        for (const [k, v] of Object.entries(item)) if (f.elements?.[k]) f.elements[k].value = v ?? '';
      };

      document.getElementById('profile-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await saveProfileForm();
          notify('Profile saved & KV cache purged.');
          setAvatarStatus('');
        } catch (err) {
          notify(err?.message || 'Error');
        }
      });

      document.getElementById('resume-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const form = e.target;
          const body = Object.fromEntries(new FormData(form));
          const id = body.id;
          await api(id ? \`/api/admin/resume/\${id}\` : '/api/admin/resume', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
          resetFormWithId(form);
          notify('Resume entry saved.');
          await loadAll();
        } catch (err) {
          notify(err?.message || 'Error');
        }
      });
      document.getElementById('resume-reset')?.addEventListener('click', () => {
        resetFormWithId(document.getElementById('resume-form'));
      });

      document.getElementById('language-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const form = e.target;
          const body = Object.fromEntries(new FormData(form));
          const id = body.id;
          body.proficiency = Number(body.proficiency === '' ? 100 : body.proficiency);
          body.sort_order = Number(body.sort_order || 0);
          await api(id ? \`/api/admin/languages/\${id}\` : '/api/admin/languages', {
            method: id ? 'PUT' : 'POST',
            body: JSON.stringify(body)
          });
          resetFormWithId(form);
          notify('Language saved & cache purged.');
          await loadAll();
        } catch (err) {
          notify(err?.message || 'Error');
        }
      });
      document.getElementById('language-reset')?.addEventListener('click', () => {
        resetFormWithId(document.getElementById('language-form'));
      });

      document.getElementById('project-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const form = e.target;
          const fd = new FormData(form);
          const body = Object.fromEntries(fd);
          body.is_featured = Boolean(form.elements?.is_featured?.checked);
          body.tech_stack = String(body.tech_stack || '').split(',').map((s) => s.trim()).filter(Boolean);
          const id = body.id;
          await api(id ? \`/api/admin/projects/\${id}\` : '/api/admin/projects', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
          resetFormWithId(form);
          notify('Project saved.');
          await loadAll();
        } catch (err) {
          notify(err?.message || 'Error');
        }
      });
      document.getElementById('project-reset')?.addEventListener('click', () => {
        resetFormWithId(document.getElementById('project-form'));
      });

      document.getElementById('link-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const form = e.target;
          const body = Object.fromEntries(new FormData(form));
          const id = body.id;
          await api(id ? \`/api/admin/links/\${id}\` : '/api/admin/links', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
          resetFormWithId(form);
          notify('Link saved.');
          await loadAll();
        } catch (err) {
          notify(err?.message || 'Error');
        }
      });
      document.getElementById('link-reset')?.addEventListener('click', () => {
        resetFormWithId(document.getElementById('link-form'));
      });

      document.getElementById('score-admin-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const form = e.target;
          const body = Object.fromEntries(new FormData(form));
          const id = body.id;
          body.score = Number(body.score);
          body.wave_reached = Number(body.wave_reached || 1);
          body.threats_blocked = Number(body.threats_blocked || 0);
          body.max_combo = Number(body.max_combo || 0);
          await api(id ? \`/api/admin/scores/\${id}\` : '/api/admin/scores', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
          resetFormWithId(form);
          notify('Score saved.');
          await loadScores(scoresPage.offset);
          renderOverview();
        } catch (err) {
          notify(err?.message || 'Error');
        }
      });
      document.getElementById('score-reset')?.addEventListener('click', () => {
        resetFormWithId(document.getElementById('score-admin-form'));
      });
      document.getElementById('scores-search-btn')?.addEventListener('click', () => {
        scoresPage.q = (document.getElementById('scores-search')?.value || '').trim();
        loadScores(0).catch((err) => notify(err?.message || 'Error'));
      });
      document.getElementById('scores-search')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          scoresPage.q = (e.target.value || '').trim();
          loadScores(0).catch((err) => notify(err?.message || 'Error'));
        }
      });
      document.getElementById('scores-prev')?.addEventListener('click', () => {
        loadScores(Math.max(0, scoresPage.offset - scoresPage.limit)).catch((err) => notify(err?.message || 'Error'));
      });
      document.getElementById('scores-next')?.addEventListener('click', () => {
        loadScores(scoresPage.offset + scoresPage.limit).catch((err) => notify(err?.message || 'Error'));
      });

      loadAll().catch((err) => notify(err?.message || 'Error'));
    }
  </script>
</body>
</html>`;
}
