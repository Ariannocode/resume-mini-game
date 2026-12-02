import { escapeHtml } from '../config/security.js';

export function renderAdminHtml({ authenticated, username = '' }) {
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Admin Console // Packet Hero</title>
  <style>
    :root {
      --bg: #0d1117; --panel: #161e2e; --inset: #090d14;
      --border: #2e3d59; --hi: #4b638e; --ink: #ebf1f8; --dim: #8d9db6;
      --cyan: #2ee6d6; --amber: #ffb020; --green: #34d399; --red: #ff4d6d;
    }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--ink); font-family: "Consolas", "Segoe UI", monospace; line-height: 1.5; }
    .wrap { width: min(1060px, 100% - 24px); margin: 20px auto; }
    .box { background: var(--panel); border: 2px solid var(--border); box-shadow: 4px 4px 0 #05080d; padding: 16px; margin-bottom: 16px; }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .btn { padding: 8px 14px; border: 2px solid var(--hi); background: var(--inset); color: var(--ink); font: inherit; font-weight: 700; cursor: pointer; box-shadow: 2px 2px 0 #05080d; }
    .btn-primary { background: var(--amber); color: #111; border-color: var(--ink); }
    .btn-danger { border-color: var(--red); color: var(--red); }
    .btn-tab.active { background: var(--cyan); color: #071018; border-color: var(--ink); }
    input, textarea, select { width: 100%; padding: 8px; background: var(--inset); color: var(--ink); border: 2px solid var(--border); font: inherit; }
    label { display: block; font-size: 0.8rem; color: var(--dim); margin-bottom: 4px; }
    .field { margin-bottom: 10px; }
    .msg { color: var(--amber); min-height: 1.3em; font-size: 0.85rem; }
    .hidden { display: none !important; }
    table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
    th, td { text-align: left; padding: 8px; border-bottom: 1px solid var(--border); vertical-align: top; }
    th { color: var(--cyan); }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; margin-bottom: 14px; }
    .stat-card { background: var(--inset); border: 2px solid var(--border); padding: 12px; }
    .stat-card strong { display: block; font-size: 1.4rem; color: var(--green); }
    @media (max-width: 720px) { .grid-2 { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="box row">
      <div>
        <strong style="color:var(--amber)">[HIDDEN ADMIN CONSOLE]</strong>
        <span style="color:var(--dim)">// Packet Hero Portfolio</span>
      </div>
      <div class="row">
        <a class="btn" href="/" target="_blank">View Public Site</a>
        ${
          authenticated
            ? `<span style="color:var(--green)">Operator: ${escapeHtml(username)}</span>
               <button class="btn btn-danger" id="btn-logout">Logout</button>`
            : ''
        }
      </div>
    </div>

    ${
      !authenticated
        ? `
    <div class="box" style="max-width:440px;margin:40px auto;">
      <h2 style="margin-top:0">Two-Factor Authentication</h2>
      <form id="login-form">
        <div class="field"><label>Username</label><input id="login-user" required autocomplete="username" /></div>
        <div class="field"><label>Password</label><input id="login-pass" type="password" required autocomplete="current-password" /></div>
        <button class="btn btn-primary" type="submit">Verify Password</button>
      </form>
      <form id="totp-form" class="hidden" style="margin-top:14px;">
        <div class="field"><label>6-Digit TOTP Code (Authenticator App)</label><input id="totp-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required /></div>
        <button class="btn btn-primary" type="submit">Verify TOTP & Enter</button>
      </form>
      <p class="msg" id="auth-msg"></p>
    </div>`
        : `
    <div class="box row" id="tab-bar">
      <button class="btn btn-tab active" data-tab="profile">Profile & SEO</button>
      <button class="btn btn-tab" data-tab="resume">Resume</button>
      <button class="btn btn-tab" data-tab="projects">Projects</button>
      <button class="btn btn-tab" data-tab="links">Links</button>
      <button class="btn btn-tab" data-tab="scores">Leaderboard</button>
      <button class="btn btn-tab" data-tab="stats">Visits & Audit</button>
      <span class="msg" id="global-msg"></span>
    </div>

    <section id="tab-profile" class="box tab-pane">
      <h3>Site Profile & SEO Metadata</h3>
      <form id="profile-form" class="grid-2">
        <div class="field"><label>Display Name (FA)</label><input name="display_name_fa" required /></div>
        <div class="field"><label>Display Name (EN)</label><input name="display_name_en" required /></div>
        <div class="field"><label>Headline (FA)</label><input name="headline_fa" /></div>
        <div class="field"><label>Headline (EN)</label><input name="headline_en" /></div>
        <div class="field"><label>Bio (FA)</label><textarea name="bio_fa" rows="3"></textarea></div>
        <div class="field"><label>Bio (EN)</label><textarea name="bio_en" rows="3"></textarea></div>
        <div class="field"><label>Now Status (FA)</label><input name="now_status_fa" /></div>
        <div class="field"><label>Now Status (EN)</label><input name="now_status_en" /></div>
        <div class="field"><label>SEO Keywords (FA)</label><input name="seo_keywords_fa" /></div>
        <div class="field"><label>SEO Keywords (EN)</label><input name="seo_keywords_en" /></div>
        <div class="field">
          <label>Default Visual Theme</label>
          <select name="active_theme">
            <option value="cyber">Cyber Rack</option>
            <option value="retro-gb">Retro GameBoy</option>
            <option value="paper-crt">Paper CRT</option>
          </select>
        </div>
        <div class="field" style="display:flex;align-items:flex-end;">
          <button class="btn btn-primary" type="submit">Save Profile & Purge Cache</button>
        </div>
      </form>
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
          <button class="btn btn-primary" type="submit">Save Entry</button>
          <button class="btn" type="button" id="resume-reset">Clear</button>
        </div>
      </form>
      <table><thead><tr><th>Type</th><th>Title (EN / FA)</th><th>Period</th><th>Actions</th></tr></thead><tbody id="resume-tbody"></tbody></table>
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
          <button class="btn btn-primary" type="submit">Save Project</button>
          <button class="btn" type="button" id="project-reset">Clear</button>
        </div>
      </form>
      <table><thead><tr><th>Slug</th><th>Title</th><th>Featured</th><th>Actions</th></tr></thead><tbody id="project-tbody"></tbody></table>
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
          <button class="btn btn-primary" type="submit">Save Link</button>
          <button class="btn" type="button" id="link-reset">Clear</button>
        </div>
      </form>
      <table><thead><tr><th>Platform</th><th>Label</th><th>URL</th><th>Actions</th></tr></thead><tbody id="link-tbody"></tbody></table>
    </section>

    <section id="tab-scores" class="box tab-pane hidden">
      <h3>Packet Hero Leaderboard (View & Spam Moderation Only)</h3>
      <table><thead><tr><th>#</th><th>Player</th><th>Score</th><th>Wave</th><th>Lang</th><th>Action</th></tr></thead><tbody id="scores-tbody"></tbody></table>
    </section>

    <section id="tab-stats" class="box tab-pane hidden">
      <h3>Visit Statistics & Security Audit Logs</h3>
      <div class="stats-grid" id="stats-cards"></div>
      <div class="grid-2">
        <div><h4>Top Visited Paths</h4><table><thead><tr><th>Path</th><th>Hits</th></tr></thead><tbody id="paths-tbody"></tbody></table></div>
        <div><h4>Recent Audit Logs</h4><table><thead><tr><th>Time</th><th>Action</th><th>Status</th><th>IP</th></tr></thead><tbody id="audit-tbody"></tbody></table></div>
      </div>
    </section>`
    }
  </div>

  <script>
    const authenticated = ${authenticated ? 'true' : 'false'};
    const api = async (url, opts = {}) => {
      const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
        ...opts
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Request failed');
      return data;
    };

    if (!authenticated) {
      let challengeToken = '';
      const msg = document.getElementById('auth-msg');
      const loginForm = document.getElementById('login-form');
      const totpForm = document.getElementById('totp-form');

      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        msg.textContent = 'Checking credentials...';
        try {
          const d = await api('/api/admin/login', {
            method: 'POST',
            body: JSON.stringify({
              username: document.getElementById('login-user').value,
              password: document.getElementById('login-pass').value
            })
          });
          challengeToken = d.challengeToken;
          loginForm.classList.add('hidden');
          totpForm.classList.remove('hidden');
          document.getElementById('totp-code').focus();
          msg.textContent = 'Enter your 6-digit TOTP code.';
        } catch (err) {
          msg.textContent = err.message;
        }
      });

      totpForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        msg.textContent = 'Verifying TOTP...';
        try {
          await api('/api/admin/verify-totp', {
            method: 'POST',
            body: JSON.stringify({
              challengeToken,
              code: document.getElementById('totp-code').value
            })
          });
          window.location.reload();
        } catch (err) {
          msg.textContent = err.message;
        }
      });
    } else {
      const globalMsg = document.getElementById('global-msg');
      const notify = (t) => { globalMsg.textContent = t; setTimeout(() => { if (globalMsg.textContent === t) globalMsg.textContent = ''; }, 3000); };

      document.getElementById('btn-logout').addEventListener('click', async () => {
        await api('/api/admin/logout', { method: 'POST' });
        window.location.reload();
      });

      document.getElementById('tab-bar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tab]');
        if (!btn) return;
        document.querySelectorAll('.btn-tab').forEach((b) => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('hidden', p.id !== 'tab-' + btn.dataset.tab));
      });

      let state = {};
      const loadAll = async () => {
        state = await api('/api/admin/bootstrap');
        const pf = document.getElementById('profile-form');
        if (state.profile) {
          for (const [k, v] of Object.entries(state.profile)) {
            if (pf.elements[k]) pf.elements[k].value = v ?? '';
          }
        }
        renderResume();
        renderProjects();
        renderLinks();
        renderScores();
        renderStats();
      };

      const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

      function renderResume() {
        const tb = document.getElementById('resume-tbody');
        tb.innerHTML = state.resume.map((r) => \`<tr><td>\${esc(r.section_type)}</td><td>\${esc(r.title_en)} / \${esc(r.title_fa)}</td><td>\${esc(r.period_label)}</td><td><button class="btn" onclick="editResume(\${r.id})">Edit</button> <button class="btn btn-danger" onclick="delItem('resume',\${r.id})">Del</button></td></tr>\`).join('');
      }
      function renderProjects() {
        const tb = document.getElementById('project-tbody');
        tb.innerHTML = state.projects.map((p) => \`<tr><td>\${esc(p.slug)}</td><td>\${esc(p.title_en)}</td><td>\${p.is_featured ? '★' : '-'}</td><td><button class="btn" onclick="editProject(\${p.id})">Edit</button> <button class="btn btn-danger" onclick="delItem('projects',\${p.id})">Del</button></td></tr>\`).join('');
      }
      function renderLinks() {
        const tb = document.getElementById('link-tbody');
        tb.innerHTML = state.links.map((l) => \`<tr><td>\${esc(l.platform)}</td><td>\${esc(l.label_en)}</td><td>\${esc(l.url)}</td><td><button class="btn" onclick="editLink(\${l.id})">Edit</button> <button class="btn btn-danger" onclick="delItem('links',\${l.id})">Del</button></td></tr>\`).join('');
      }
      function renderScores() {
        const tb = document.getElementById('scores-tbody');
        tb.innerHTML = state.scores.map((s, i) => \`<tr><td>#\${i+1}</td><td>\${esc(s.player_name)}</td><td>\${s.score}</td><td>W\${s.wave_reached}</td><td>\${esc(s.client_lang)}</td><td><button class="btn btn-danger" onclick="delItem('scores',\${s.id})">Remove</button></td></tr>\`).join('');
      }
      function renderStats() {
        const sum = state.stats.summary || {};
        document.getElementById('stats-cards').innerHTML =
          \`<div class="stat-card"><span>Total Visits</span><strong>\${sum.total_visits || 0}</strong></div>\` +
          \`<div class="stat-card"><span>Unique Daily</span><strong>\${sum.unique_daily_visitors || 0}</strong></div>\` +
          \`<div class="stat-card"><span>FA / EN</span><strong>\${sum.fa_visits || 0} / \${sum.en_visits || 0}</strong></div>\`;
        document.getElementById('paths-tbody').innerHTML = (state.stats.topPaths || []).map((p) => \`<tr><td>\${esc(p.path)}</td><td>\${p.hits}</td></tr>\`).join('');
        document.getElementById('audit-tbody').innerHTML = (state.auditLogs || []).map((a) => \`<tr><td>\${esc(a.created_at)}</td><td>\${esc(a.action)}</td><td>\${esc(a.status)}</td><td>\${esc(a.ip_address)}</td></tr>\`).join('');
      }

      window.delItem = async (type, id) => {
        await api(\`/api/admin/\${type}/\${id}\`, { method: 'DELETE' });
        notify('Deleted.');
        loadAll();
      };
      window.editResume = (id) => {
        const r = state.resume.find((x) => x.id === id);
        const f = document.getElementById('resume-form');
        for (const [k, v] of Object.entries(r)) if (f.elements[k]) f.elements[k].value = v ?? '';
      };
      window.editProject = (id) => {
        const p = state.projects.find((x) => x.id === id);
        const f = document.getElementById('project-form');
        for (const [k, v] of Object.entries(p)) {
          if (k === 'tech_stack') f.elements.tech_stack.value = (p.tech_stack_list || []).join(', ');
          else if (k === 'is_featured') f.elements.is_featured.checked = Boolean(v);
          else if (f.elements[k]) f.elements[k].value = v ?? '';
        }
      };
      window.editLink = (id) => {
        const l = state.links.find((x) => x.id === id);
        const f = document.getElementById('link-form');
        for (const [k, v] of Object.entries(l)) if (f.elements[k]) f.elements[k].value = v ?? '';
      };

      document.getElementById('profile-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(e.target));
        await api('/api/admin/profile', { method: 'PUT', body: JSON.stringify(body) });
        notify('Profile saved & KV cache purged.');
      });

      document.getElementById('resume-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(e.target));
        const id = body.id;
        await api(id ? \`/api/admin/resume/\${id}\` : '/api/admin/resume', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
        e.target.reset();
        notify('Resume entry saved.');
        loadAll();
      });
      document.getElementById('resume-reset').addEventListener('click', () => document.getElementById('resume-form').reset());

      document.getElementById('project-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const body = Object.fromEntries(fd);
        body.is_featured = e.target.elements.is_featured.checked;
        body.tech_stack = String(body.tech_stack || '').split(',').map((s) => s.trim()).filter(Boolean);
        const id = body.id;
        await api(id ? \`/api/admin/projects/\${id}\` : '/api/admin/projects', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
        e.target.reset();
        notify('Project saved.');
        loadAll();
      });
      document.getElementById('project-reset').addEventListener('click', () => document.getElementById('project-form').reset());

      document.getElementById('link-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(e.target));
        const id = body.id;
        await api(id ? \`/api/admin/links/\${id}\` : '/api/admin/links', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
        e.target.reset();
        notify('Link saved.');
        loadAll();
      });
      document.getElementById('link-reset').addEventListener('click', () => document.getElementById('link-form').reset());

      loadAll().catch((err) => notify(err.message));
    }
  </script>
</body>
</html>`;
}
