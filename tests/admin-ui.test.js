import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { THEME_PALETTES } from '../site.config.js';
import { renderAdminHtml } from '../src/admin-ui/template.js';

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr', 'rect'
]);
const FORM_CONTROL_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON']);

function decodeHtml(str) {
  return String(str)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripTags(html) {
  return decodeHtml(String(html || '').replace(/<[^>]+>/g, ''));
}

function parseAttributes(raw) {
  const attrs = new Map();
  const attrRe = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = attrRe.exec(raw)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    attrs.set(key, decodeHtml(val));
  }
  return attrs;
}

function toKebabCase(camel) {
  return camel.replace(/[A-Z]/g, (ch) => '-' + ch.toLowerCase());
}

class SandboxElement {
  constructor(tagName, attrs = new Map(), ownerDocument = null) {
    this.tagName = tagName.toUpperCase();
    this.nodeType = 1;
    this.ownerDocument = ownerDocument;
    this.parentNode = null;
    this.children = [];
    this.attributes = new Map(attrs);
    this.style = {};
    this.listeners = new Map();
    this._innerHTML = '';
    this._textContent = null;
    this._value = undefined;
    this._checked = this.attributes.has('checked');
    this.defaultChecked = this._checked;
    this.disabled = this.attributes.has('disabled');
    this.files = [];

    const initialClass = this.attributes.get('class') || '';
    this._classes = new Set(initialClass.split(/\s+/).filter(Boolean));
    this.classList = {
      contains: (c) => this._classes.has(c),
      add: (...cs) => {
        for (const c of cs) if (c) this._classes.add(c);
        this.attributes.set('class', [...this._classes].join(' '));
      },
      remove: (...cs) => {
        for (const c of cs) this._classes.delete(c);
        this.attributes.set('class', [...this._classes].join(' '));
      },
      toggle: (c, force) => {
        const shouldAdd = force === undefined ? !this._classes.has(c) : Boolean(force);
        if (shouldAdd) this._classes.add(c);
        else this._classes.delete(c);
        this.attributes.set('class', [...this._classes].join(' '));
        return shouldAdd;
      }
    };

    this.dataset = new Proxy(
      {},
      {
        get: (_, prop) => {
          if (typeof prop !== 'string') return undefined;
          return this.attributes.get('data-' + toKebabCase(prop));
        },
        set: (_, prop, val) => {
          if (typeof prop === 'string') {
            this.attributes.set('data-' + toKebabCase(prop), String(val));
          }
          return true;
        },
        has: (_, prop) => typeof prop === 'string' && this.attributes.has('data-' + toKebabCase(prop))
      }
    );
  }

  get id() {
    return this.attributes.get('id') || '';
  }

  set id(val) {
    this.attributes.set('id', String(val));
  }

  get name() {
    return this.attributes.get('name') || '';
  }

  get type() {
    if (this.tagName === 'INPUT') return (this.attributes.get('type') || 'text').toLowerCase();
    if (this.tagName === 'BUTTON') return (this.attributes.get('type') || 'submit').toLowerCase();
    if (this.tagName === 'SELECT') return 'select-one';
    if (this.tagName === 'TEXTAREA') return 'textarea';
    return '';
  }

  get className() {
    return [...this._classes].join(' ');
  }

  set className(val) {
    this._classes = new Set(String(val || '').split(/\s+/).filter(Boolean));
    this.attributes.set('class', [...this._classes].join(' '));
  }

  get defaultValue() {
    if (this.tagName === 'TEXTAREA') return this._rawChildText();
    return this.attributes.get('value') ?? '';
  }

  get options() {
    return this.descendants((el) => el.tagName === 'OPTION');
  }

  get value() {
    if (this.tagName === 'SELECT') {
      if (this._value !== undefined) return this._value;
      const opts = this.options;
      const selected = opts.find((o) => o.attributes.has('selected')) || opts[0];
      return selected ? selected.optionValue : '';
    }
    if (this.tagName === 'OPTION') {
      return this.optionValue;
    }
    if (this._value !== undefined) return this._value;
    return this.defaultValue;
  }

  set value(val) {
    const strVal = val === null || val === undefined ? '' : String(val);
    if (this.tagName === 'SELECT') {
      const match = this.options.find((o) => o.optionValue === strVal);
      this._value = match ? match.optionValue : '';
      return;
    }
    this._value = strVal;
  }

  get optionValue() {
    return this.attributes.has('value') ? this.attributes.get('value') : this._rawChildText();
  }

  get checked() {
    return this._checked;
  }

  set checked(val) {
    this._checked = Boolean(val);
  }

  get innerHTML() {
    return this._innerHTML;
  }

  set innerHTML(val) {
    this._innerHTML = String(val ?? '');
    this._textContent = null;
  }

  get textContent() {
    if (this._textContent !== null) return this._textContent;
    if (this._innerHTML) return stripTags(this._innerHTML);
    return this._rawChildText();
  }

  set textContent(val) {
    this._textContent = String(val ?? '');
    this._innerHTML = '';
  }

  _rawChildText() {
    if (this._rawText !== undefined) return this._rawText;
    return this.children.map((c) => c.textContent).join('');
  }

  getAttribute(k) {
    const key = String(k).toLowerCase();
    return this.attributes.has(key) ? this.attributes.get(key) : null;
  }

  setAttribute(k, v) {
    const key = String(k).toLowerCase();
    const val = String(v);
    this.attributes.set(key, val);
    if (key === 'class') {
      this._classes = new Set(val.split(/\s+/).filter(Boolean));
    }
  }

  removeAttribute(k) {
    const key = String(k).toLowerCase();
    this.attributes.delete(key);
    if (key === 'class') this._classes.clear();
  }

  hasAttribute(k) {
    return this.attributes.has(String(k).toLowerCase());
  }

  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  focus() {
    if (this.ownerDocument) this.ownerDocument.activeElement = this;
  }

  addEventListener(type, fn) {
    const key = String(type).toLowerCase();
    if (!this.listeners.has(key)) this.listeners.set(key, []);
    this.listeners.get(key).push(fn);
  }

  removeEventListener(type, fn) {
    const key = String(type).toLowerCase();
    const arr = this.listeners.get(key);
    if (!arr) return;
    this.listeners.set(key, arr.filter((item) => item !== fn));
  }

  descendants(predicate = null) {
    const out = [];
    const walk = (node) => {
      for (const child of node.children) {
        if (!predicate || predicate(child)) out.push(child);
        walk(child);
      }
    };
    walk(this);
    return out;
  }

  querySelectorAll(selector) {
    const groups = String(selector).split(',').map((s) => s.trim()).filter(Boolean);
    const seen = new Set();
    const results = [];
    for (const group of groups) {
      for (const el of this.descendants()) {
        if (matchesSelector(el, group) && !seen.has(el)) {
          seen.add(el);
          results.push(el);
        }
      }
    }
    return results;
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }

  closest(selector) {
    let cur = this;
    while (cur) {
      if (matchesSelector(cur, selector)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }

  get elements() {
    const controls = this.descendants((el) => FORM_CONTROL_TAGS.has(el.tagName));
    return new Proxy(controls, {
      get(target, prop) {
        if (prop in target) {
          const v = target[prop];
          return typeof v === 'function' ? v.bind(target) : v;
        }
        if (typeof prop === 'string') {
          return target.find((el) => el.name === prop || el.id === prop);
        }
        return undefined;
      }
    });
  }

  reset() {
    if (this.tagName !== 'FORM') return;
    for (const el of this.descendants((c) => FORM_CONTROL_TAGS.has(c.tagName))) {
      // Real HTML form.reset() does not reset hidden inputs; handlers must clear hidden id explicitly.
      if (el.tagName === 'INPUT' && el.type === 'hidden') continue;
      if (el.tagName === 'INPUT' && (el.type === 'checkbox' || el.type === 'radio')) {
        el.checked = el.defaultChecked;
      } else {
        el._value = undefined;
      }
    }
  }
}

function matchesSimpleSelector(el, token) {
  if (!token || !el) return false;
  let rest = token.trim();
  const tagMatch = rest.match(/^[a-zA-Z][a-zA-Z0-9-]*/);
  if (tagMatch) {
    if (el.tagName !== tagMatch[0].toUpperCase()) return false;
    rest = rest.slice(tagMatch[0].length);
  }
  while (rest.length > 0) {
    if (rest[0] === '#') {
      const m = rest.match(/^#([^\s.#\[]+)/);
      if (!m || el.id !== m[1]) return false;
      rest = rest.slice(m[0].length);
    } else if (rest[0] === '.') {
      const m = rest.match(/^\.([^\s.#\[]+)/);
      if (!m || !el.classList.contains(m[1])) return false;
      rest = rest.slice(m[0].length);
    } else if (rest[0] === '[') {
      const m = rest.match(/^\[([^\s=\]]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/);
      if (!m) return false;
      const attrName = m[1].toLowerCase();
      if (!el.hasAttribute(attrName)) return false;
      const expected = m[2] ?? m[3] ?? m[4];
      if (expected !== undefined && el.getAttribute(attrName) !== expected) return false;
      rest = rest.slice(m[0].length);
    } else {
      return false;
    }
  }
  return true;
}

function matchesSelector(el, selector) {
  const parts = String(selector).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return false;
  if (!matchesSimpleSelector(el, parts[parts.length - 1])) return false;
  let cur = el.parentNode;
  for (let i = parts.length - 2; i >= 0; i -= 1) {
    while (cur && !matchesSimpleSelector(cur, parts[i])) {
      cur = cur.parentNode;
    }
    if (!cur) return false;
    cur = cur.parentNode;
  }
  return true;
}

function parseHtmlTree(html) {
  const bodyMatch = html.match(/<body>([\s\S]*?)<\/body>/i);
  assert.ok(bodyMatch, 'Expected <body> in Admin HTML');
  const bodyMarkup = bodyMatch[1].replace(/<script>[\s\S]*?<\/script>/gi, '');

  const doc = {
    activeElement: null,
    body: null,
    getElementById(id) {
      return this.body.descendants((el) => el.id === id)[0] || null;
    },
    querySelector(sel) {
      return this.body.querySelector(sel);
    },
    querySelectorAll(sel) {
      return this.body.querySelectorAll(sel);
    },
    createElement(tag) {
      return new SandboxElement(tag, new Map(), this);
    }
  };
  const root = new SandboxElement('BODY', new Map(), doc);
  doc.body = root;
  const stack = [root];

  let idx = 0;
  while (idx < bodyMarkup.length) {
    const lt = bodyMarkup.indexOf('<', idx);
    if (lt === -1) {
      const text = decodeHtml(bodyMarkup.slice(idx));
      if (text) {
        const top = stack[stack.length - 1];
        top._rawText = (top._rawText || '') + text;
      }
      break;
    }
    if (lt > idx) {
      const text = decodeHtml(bodyMarkup.slice(idx, lt));
      const top = stack[stack.length - 1];
      top._rawText = (top._rawText || '') + text;
    }

    let i = lt + 1;
    let quote = '';
    while (i < bodyMarkup.length) {
      const ch = bodyMarkup[i];
      if (quote) {
        if (ch === quote) quote = '';
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '>') {
        break;
      }
      i += 1;
    }

    const rawTag = bodyMarkup.slice(lt + 1, i).trim();
    idx = i + 1;

    if (!rawTag || rawTag.startsWith('!--')) continue;
    if (rawTag.startsWith('/')) {
      const closeName = rawTag.slice(1).trim().toUpperCase();
      while (stack.length > 1) {
        const popped = stack.pop();
        if (popped.tagName === closeName) break;
      }
      continue;
    }

    const selfClosing = rawTag.endsWith('/');
    const cleaned = selfClosing ? rawTag.slice(0, -1).trim() : rawTag;
    const spaceIdx = cleaned.search(/\s/);
    const tagName = (spaceIdx === -1 ? cleaned : cleaned.slice(0, spaceIdx)).toLowerCase();
    const attrText = spaceIdx === -1 ? '' : cleaned.slice(spaceIdx + 1);
    const el = new SandboxElement(tagName, parseAttributes(attrText), doc);
    stack[stack.length - 1].appendChild(el);

    if (!selfClosing && !VOID_TAGS.has(tagName)) {
      stack.push(el);
    }
  }

  return doc;
}

function extractInlineScript(html) {
  const matches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
  assert.equal(matches.length, 1, 'Expected exactly one inline <script> block in Admin HTML');
  return matches[0][1];
}

function createSandboxFormDataClass() {
  return class SandboxFormData {
    constructor(formEl) {
      this._entries = [];
      if (!formEl) return;
      for (const el of formEl.descendants((c) => FORM_CONTROL_TAGS.has(c.tagName))) {
        if (!el.name || el.disabled) continue;
        if (el.tagName === 'BUTTON' || el.type === 'submit' || el.type === 'button' || el.type === 'file') {
          continue;
        }
        if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) continue;
        const val = el.type === 'checkbox' || el.type === 'radio'
          ? (el.attributes.get('value') ?? 'on')
          : String(el.value ?? '');
        this._entries.push([el.name, val]);
      }
    }

    entries() {
      return this._entries[Symbol.iterator]();
    }

    [Symbol.iterator]() {
      return this.entries();
    }

    get(name) {
      const found = this._entries.find(([k]) => k === name);
      return found ? found[1] : null;
    }
  };
}

async function flushMicrotasks(rounds = 8) {
  for (let i = 0; i < rounds; i += 1) {
    await Promise.resolve();
  }
}

async function mountAdminScript({ authenticated, username = 'admin', fetchImpl }) {
  const html = renderAdminHtml({ authenticated, username });
  const scriptCode = extractInlineScript(html);
  const document = parseHtmlTree(html);
  let reloadCount = 0;
  const timers = new Map();
  let nextTimerId = 1;

  const sandbox = {
    document,
    location: {
      reload() {
        reloadCount += 1;
      }
    },
    fetch: async (url, opts = {}) => fetchImpl(String(url), opts),
    FormData: createSandboxFormDataClass(),
    URLSearchParams,
    setTimeout: (fn) => {
      const id = nextTimerId++;
      timers.set(id, fn);
      return id;
    },
    clearTimeout: (id) => {
      timers.delete(id);
    },
    console,
    Math,
    JSON,
    Promise,
    Error,
    Number,
    String,
    Boolean,
    Object,
    Array,
    Date,
    RegExp,
    Map,
    Set
  };
  sandbox.window = sandbox;

  const context = vm.createContext(sandbox);
  const script = new vm.Script(scriptCode, {
    filename: authenticated ? 'admin-dashboard-inline.js' : 'admin-login-inline.js'
  });
  script.runInContext(context);
  await flushMicrotasks();

  async function fireEvent(target, type, init = {}) {
    assert.ok(target, `Cannot dispatch ${type} on missing element`);
    const event = {
      type,
      target,
      currentTarget: null,
      defaultPrevented: false,
      propagationStopped: false,
      key: init.key ?? '',
      preventDefault() {
        this.defaultPrevented = true;
      },
      stopPropagation() {
        this.propagationStopped = true;
      },
      ...init
    };

    const pending = [];
    let cur = target;
    while (cur) {
      const listeners = cur.listeners.get(String(type).toLowerCase()) || [];
      event.currentTarget = cur;
      for (const fn of listeners) {
        const ret = fn.call(cur, event);
        if (ret && typeof ret.then === 'function') {
          pending.push(ret);
        }
      }
      if (event.propagationStopped) break;
      cur = cur.parentNode;
    }
    if (pending.length > 0) {
      await Promise.all(pending);
    }
    await flushMicrotasks();
    return event;
  }

  return {
    html,
    document,
    sandbox,
    fireEvent,
    getReloadCount: () => reloadCount,
    runTimers: () => {
      for (const [id, fn] of [...timers.entries()]) {
        timers.delete(id);
        fn();
      }
    }
  };
}

function jsonHttpResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return body;
    }
  };
}

function createSampleBootstrap() {
  return {
    profile: {
      display_name_fa: 'آرین ناصری',
      display_name_en: 'Arian Naseri',
      headline_fa: 'توسعه‌دهنده بک‌اند',
      headline_en: 'Backend Developer',
      bio_fa: 'متن فارسی',
      bio_en: 'English bio',
      now_status_fa: 'آنلاین',
      now_status_en: 'Online',
      seo_keywords_fa: 'کلودفلر',
      seo_keywords_en: 'cloudflare',
      active_theme: 'amber',
      avatar_data: ''
    },
    resume: [
      {
        id: 1,
        section_type: 'experience',
        title_fa: 'مهندس سیستم',
        title_en: 'Systems Engineer',
        subtitle_fa: 'بک‌اند',
        subtitle_en: 'Backend',
        body_fa: 'توضیح',
        body_en: 'Built APIs',
        period_label: '2025',
        sort_order: 1
      },
      {
        id: 2,
        section_type: 'skill',
        title_fa: 'مهارت',
        title_en: 'Edge Workers',
        subtitle_fa: 'KV/D1',
        subtitle_en: 'KV/D1',
        body_fa: '',
        body_en: '',
        period_label: 'Core',
        sort_order: 2
      }
    ],
    languages: [
      {
        id: 1,
        code: 'fa',
        name_fa: 'فارسی',
        name_en: 'Persian',
        level_fa: 'مادری',
        level_en: 'Native',
        proficiency: 100,
        sort_order: 1
      },
      {
        id: 2,
        code: 'en',
        name_fa: 'انگلیسی',
        name_en: 'English',
        level_fa: 'مسلط',
        level_en: 'Fluent',
        proficiency: 85,
        sort_order: 2
      },
      {
        id: 3,
        code: 'de',
        name_fa: 'آلمانی',
        name_en: 'German',
        level_fa: 'متوسط',
        level_en: 'Intermediate',
        proficiency: 60,
        sort_order: 3
      }
    ],
    projects: [
      {
        id: 10,
        slug: 'bug-ninja',
        title_fa: 'باگ نینجا',
        title_en: 'Bug Ninja',
        summary_fa: 'خلاصه',
        summary_en: 'Arcade resume',
        description_fa: 'توضیح',
        description_en: 'Full desc',
        tech_stack_list: ['Workers', 'D1'],
        repo_url: 'https://github.com/Ariannocode/resume-mini-game',
        live_url: 'https://example.workers.dev',
        is_featured: 1,
        sort_order: 1
      },
      {
        id: 11,
        slug: 'edge-cache',
        title_fa: 'کش لبه',
        title_en: 'Edge Cache',
        summary_fa: 'کش',
        summary_en: 'Fast cache',
        description_fa: 'توضیح',
        description_en: 'Details',
        tech_stack_list: ['KV'],
        repo_url: '',
        live_url: '',
        is_featured: 0,
        sort_order: 2
      }
    ],
    links: [
      {
        id: 20,
        platform: 'github',
        label_fa: 'گیت‌هاب',
        label_en: 'GitHub',
        url: 'https://github.com/Ariannocode',
        icon_key: 'github',
        sort_order: 1
      }
    ],
    scores: [
      {
        id: 30,
        player_name: 'Nora',
        score: 980,
        wave_reached: 7,
        threats_blocked: 48,
        max_combo: 12,
        client_lang: 'en',
        device_hash: 'devhash123456'
      },
      {
        id: 31,
        player_name: 'Arian',
        score: 750,
        wave_reached: 5,
        threats_blocked: 32,
        max_combo: 8,
        client_lang: 'fa',
        device_hash: null
      }
    ],
    scoresTotal: 15,
    stats: {
      summary: {
        total_visits: 420,
        unique_daily_visitors: 110,
        fa_visits: 250,
        en_visits: 170
      },
      topPaths: [
        { path: '/fa/', hits: 250 },
        { path: '/en/', hits: 170 }
      ]
    },
    auditLogs: [
      {
        created_at: '2026-12-06 12:00:00',
        action: 'ADMIN_LOGIN',
        status: 'SUCCESS',
        ip_address: '127.0.0.1'
      }
    ]
  };
}

test('Admin UI (unauthenticated): executes 2-stage PBKDF2 + TOTP login and handles 401 challenge retry cleanly', async () => {
  const requests = [];
  const mounted = await mountAdminScript({
    authenticated: false,
    fetchImpl: async (url, opts) => {
      const body = opts.body ? JSON.parse(opts.body) : null;
      requests.push({ url, method: opts.method || 'GET', body });
      if (url === '/api/admin/login') {
        return jsonHttpResponse({ step: 'TOTP_REQUIRED', challengeToken: 'chal-1' });
      }
      if (url === '/api/admin/verify-totp') {
        assert.equal(body.challengeToken, 'chal-1');
        assert.equal(body.code, '123456');
        return jsonHttpResponse({ ok: true, username: 'admin' });
      }
      throw new Error(`Unexpected URL: ${url}`);
    }
  });

  const { document, fireEvent, getReloadCount } = mounted;
  const loginForm = document.getElementById('login-form');
  const userEl = document.getElementById('login-user');
  const passEl = document.getElementById('login-pass');
  const totpEl = document.getElementById('totp-code');
  const msgEl = document.getElementById('auth-msg');

  userEl.value = ' admin ';
  passEl.value = 'MyStrongPass123!';
  totpEl.value = '';

  // Stage 1: password submit -> TOTP_REQUIRED -> focus TOTP input
  await fireEvent(loginForm, 'submit');
  assert.equal(requests.length, 1);
  assert.deepEqual(requests[0], {
    url: '/api/admin/login',
    method: 'POST',
    body: { username: 'admin', password: 'MyStrongPass123!' }
  });
  assert.match(msgEl.textContent, /TOTP/i);
  assert.equal(document.activeElement, totpEl);
  assert.equal(getReloadCount(), 0);

  // Stage 2: TOTP submit (with space formatting) -> verify-totp -> reload
  totpEl.value = '123 456';
  await fireEvent(loginForm, 'submit');
  assert.equal(requests.length, 2);
  assert.equal(requests[1].url, '/api/admin/verify-totp');
  assert.equal(getReloadCount(), 1);

  // 401 Challenge expiry / invalid challenge retry flow
  const retryRequests = [];
  let loginSeq = 0;
  const retryMount = await mountAdminScript({
    authenticated: false,
    fetchImpl: async (url, opts) => {
      const body = opts.body ? JSON.parse(opts.body) : null;
      retryRequests.push({ url, method: opts.method || 'GET', body });
      if (url === '/api/admin/login') {
        loginSeq += 1;
        return jsonHttpResponse({ step: 'TOTP_REQUIRED', challengeToken: `chal-${loginSeq}` });
      }
      if (url === '/api/admin/verify-totp') {
        if (body.challengeToken === 'chal-1') {
          return jsonHttpResponse({ error: 'Challenge expired or invalid' }, 401);
        }
        if (body.challengeToken === 'chal-2' && body.code === '654321') {
          return jsonHttpResponse({ ok: true, username: 'admin' });
        }
        return jsonHttpResponse({ error: 'Invalid 6-digit TOTP code' }, 401);
      }
      throw new Error(`Unexpected URL: ${url}`);
    }
  });

  const rDoc = retryMount.document;
  rDoc.getElementById('login-user').value = 'admin';
  rDoc.getElementById('login-pass').value = 'MyStrongPass123!';
  await retryMount.fireEvent(rDoc.getElementById('login-form'), 'submit');
  assert.equal(retryRequests.length, 1);

  // First TOTP verify gets 401; challengeToken should reset so next submit obtains chal-2 and succeeds
  rDoc.getElementById('totp-code').value = '111222';
  await retryMount.fireEvent(rDoc.getElementById('login-form'), 'submit');
  assert.equal(retryMount.getReloadCount(), 0);
  assert.match(rDoc.getElementById('auth-msg').textContent, /Challenge expired or invalid/);

  rDoc.getElementById('totp-code').value = '654321';
  await retryMount.fireEvent(rDoc.getElementById('login-form'), 'submit');
  assert.equal(retryMount.getReloadCount(), 1);
  assert.equal(retryRequests.filter((r) => r.url === '/api/admin/login').length, 2);
  assert.equal(retryRequests[retryRequests.length - 1].body.challengeToken, 'chal-2');
});

test('Admin UI (authenticated): executes without TDZ/ReferenceError, syncs 4 theme swatches, and populates dashboard via loadAll()', async () => {
  const sample = createSampleBootstrap();
  const mounted = await mountAdminScript({
    authenticated: true,
    username: 'arian',
    fetchImpl: async (url) => {
      if (url === '/api/admin/bootstrap') return jsonHttpResponse(sample);
      throw new Error(`Unexpected URL: ${url}`);
    }
  });

  const { document, fireEvent } = mounted;
  const themeSelect = document.getElementById('active-theme-select');
  const swatchBar = document.getElementById('theme-swatch-bar');

  // Bootstrap loaded amber theme and rendered swatches cleanly
  assert.equal(themeSelect.value, 'amber');
  assert.match(swatchBar.innerHTML, new RegExp(THEME_PALETTES.amber.label));

  // Verify syncThemeSwatches() for all 4 palettes
  for (const themeKey of ['cyber', 'amber', 'handheld', 'sakura']) {
    const pal = THEME_PALETTES[themeKey];
    themeSelect.value = themeKey;
    await fireEvent(themeSelect, 'change');
    for (const color of [pal.bg, pal.surface, pal.primary, pal.secondary, pal.danger]) {
      assert.ok(
        swatchBar.innerHTML.includes(`background:${color}`),
        `Missing swatch color ${color} for theme ${themeKey}`
      );
    }
    assert.ok(swatchBar.innerHTML.includes(pal.label), `Missing label for theme ${themeKey}`);
  }

  // Verify loadAll() populated all sections
  const overview = document.getElementById('overview-cards');
  assert.match(overview.innerHTML, /Languages<\/span><strong>3<\/strong>/);
  assert.match(overview.innerHTML, /Projects<\/span><strong>2<\/strong>/);
  assert.match(overview.innerHTML, /Resume Entries<\/span><strong>2<\/strong>/);
  assert.match(overview.innerHTML, /Recorded Players<\/span><strong>15<\/strong>/);

  const languagesTbody = document.getElementById('languages-tbody');
  assert.match(languagesTbody.innerHTML, />FA<\/strong>/);
  assert.match(languagesTbody.innerHTML, /German/);
  assert.match(languagesTbody.innerHTML, /width:60%/);

  const resumeTbody = document.getElementById('resume-tbody');
  assert.match(resumeTbody.innerHTML, /Systems Engineer/);
  assert.match(resumeTbody.innerHTML, /Edge Workers/);

  const projectTbody = document.getElementById('project-tbody');
  assert.match(projectTbody.innerHTML, /bug-ninja/);
  assert.match(projectTbody.innerHTML, /★/);

  const linkTbody = document.getElementById('link-tbody');
  assert.match(linkTbody.innerHTML, /github/);
  assert.match(linkTbody.innerHTML, /https:\/\/github\.com\/Ariannocode/);

  const scoresTbody = document.getElementById('scores-tbody');
  assert.match(scoresTbody.innerHTML, /#01/);
  assert.match(scoresTbody.innerHTML, /Nora/);
  assert.match(scoresTbody.innerHTML, /manual/);
  assert.match(document.getElementById('scores-count').textContent, /Total Recorded Players: 15/);

  const statsCards = document.getElementById('stats-cards');
  assert.match(statsCards.innerHTML, /Total Visits<\/span><strong>420<\/strong>/);
  assert.match(statsCards.innerHTML, /250 \/ 170/);
  assert.match(document.getElementById('paths-tbody').innerHTML, /\/fa\//);
  assert.match(document.getElementById('audit-tbody').innerHTML, /ADMIN_LOGIN/);

  // Invalid theme in D1 safely falls back to cyber during loadAll()
  const invalidThemeSample = createSampleBootstrap();
  invalidThemeSample.profile.active_theme = 'nonexistent-theme';
  const fallbackMounted = await mountAdminScript({
    authenticated: true,
    fetchImpl: async (url) => {
      if (url === '/api/admin/bootstrap') return jsonHttpResponse(invalidThemeSample);
      throw new Error(`Unexpected URL: ${url}`);
    }
  });
  assert.equal(fallbackMounted.document.getElementById('active-theme-select').value, 'cyber');
  assert.ok(fallbackMounted.document.getElementById('theme-swatch-bar').innerHTML.includes(THEME_PALETTES.cyber.label));
});

test('Admin UI (authenticated): tab switching, all CRUD form submissions, hidden id reset, pagination, and logout work cleanly', async () => {
  const sample = createSampleBootstrap();
  sample.scoresTotal = 202;
  const apiCalls = [];

  const mounted = await mountAdminScript({
    authenticated: true,
    fetchImpl: async (url, opts = {}) => {
      const method = opts.method || 'GET';
      const body = opts.body ? JSON.parse(opts.body) : null;
      apiCalls.push({ url, method, body });

      if (url === '/api/admin/bootstrap') return jsonHttpResponse(sample);
      if (url.startsWith('/api/admin/scores?')) {
        const parsedUrl = new URL('https://example.local' + url);
        const offset = Number(parsedUrl.searchParams.get('offset') || 0);
        return jsonHttpResponse({ scores: sample.scores, offset, total: sample.scoresTotal });
      }
      if (url === '/api/admin/profile' && method === 'PUT') return jsonHttpResponse({ ok: true });
      if (url.startsWith('/api/admin/languages')) return jsonHttpResponse({ ok: true, id: 99 }, method === 'POST' ? 201 : 200);
      if (url.startsWith('/api/admin/resume')) return jsonHttpResponse({ ok: true, id: 88 }, method === 'POST' ? 201 : 200);
      if (url.startsWith('/api/admin/projects')) return jsonHttpResponse({ ok: true, id: 77 }, method === 'POST' ? 201 : 200);
      if (url.startsWith('/api/admin/links')) return jsonHttpResponse({ ok: true, id: 66 }, method === 'POST' ? 201 : 200);
      if (url.startsWith('/api/admin/scores')) return jsonHttpResponse({ ok: true, id: 55 }, method === 'POST' ? 201 : 200);
      if (url === '/api/admin/logout' && method === 'POST') return jsonHttpResponse({ ok: true });
      throw new Error(`Unexpected request: ${method} ${url}`);
    }
  });

  const { document, sandbox, fireEvent, getReloadCount, runTimers } = mounted;

  // 1. Tab switching across all tabs
  for (const tabName of ['languages', 'resume', 'projects', 'links', 'scores', 'stats', 'profile']) {
    const btn = document.querySelector(`.btn-tab[data-tab="${tabName}"]`);
    assert.ok(btn, `Missing tab button for ${tabName}`);
    await fireEvent(btn, 'click');
    for (const tabBtn of document.querySelectorAll('.btn-tab')) {
      assert.equal(tabBtn.classList.contains('active'), tabBtn === btn);
    }
    for (const pane of document.querySelectorAll('.tab-pane')) {
      assert.equal(pane.classList.contains('hidden'), pane.id !== `tab-${tabName}`);
    }
  }

  // 2. Profile form submission
  const profileForm = document.getElementById('profile-form');
  profileForm.elements.active_theme.value = 'sakura';
  await fireEvent(profileForm, 'submit');
  const lastProfileCall = apiCalls.at(-1);
  assert.equal(lastProfileCall.url, '/api/admin/profile');
  assert.equal(lastProfileCall.method, 'PUT');
  assert.equal(lastProfileCall.body.active_theme, 'sakura');
  assert.match(document.getElementById('global-msg').textContent, /Profile saved/);
  runTimers();
  assert.equal(document.getElementById('global-msg').textContent, '');

  // 2b. Avatar clear button clears input/preview and saves profile
  document.getElementById('avatar-data-input').value = 'https://example.com/avatar.png';
  await fireEvent(document.getElementById('avatar-clear-btn'), 'click');
  assert.equal(document.getElementById('avatar-data-input').value, '');
  assert.equal(document.getElementById('avatar-preview').style.display, 'none');
  assert.match(document.getElementById('avatar-status').textContent, /Photo cleared/);

  // 3. Language form: edit -> PUT -> clears hidden id -> reset -> POST
  sandbox.editLanguage(3);
  const langForm = document.getElementById('language-form');
  assert.equal(langForm.elements.id.value, '3');
  await fireEvent(langForm, 'submit');
  assert.ok(apiCalls.some((c) => c.url === '/api/admin/languages/3' && c.method === 'PUT' && c.body.proficiency === 60));
  assert.equal(langForm.elements.id.value, '');

  langForm.elements.code.value = 'fr';
  langForm.elements.name_fa.value = 'فرانسوی';
  langForm.elements.name_en.value = 'French';
  langForm.elements.level_fa.value = 'مقدماتی';
  langForm.elements.level_en.value = 'Basic';
  langForm.elements.proficiency.value = '35';
  await fireEvent(langForm, 'submit');
  assert.ok(apiCalls.some((c) => c.url === '/api/admin/languages' && c.method === 'POST' && c.body.code === 'fr'));

  // 4. Resume form: edit -> PUT -> clears hidden id
  sandbox.editResume(1);
  const resumeForm = document.getElementById('resume-form');
  assert.equal(resumeForm.elements.id.value, '1');
  await fireEvent(resumeForm, 'submit');
  assert.ok(apiCalls.some((c) => c.url === '/api/admin/resume/1' && c.method === 'PUT'));
  assert.equal(resumeForm.elements.id.value, '');

  resumeForm.elements.id.value = '99';
  await fireEvent(document.getElementById('resume-reset'), 'click');
  assert.equal(resumeForm.elements.id.value, '');

  // 5. Project form: edit -> PUT (with tech_stack array & is_featured boolean) -> clears hidden id
  sandbox.editProject(10);
  const projectForm = document.getElementById('project-form');
  assert.equal(projectForm.elements.id.value, '10');
  assert.equal(projectForm.elements.is_featured.checked, true);
  assert.equal(projectForm.elements.tech_stack.value, 'Workers, D1');
  await fireEvent(projectForm, 'submit');
  assert.ok(
    apiCalls.some(
      (c) =>
        c.url === '/api/admin/projects/10' &&
        c.method === 'PUT' &&
        c.body.is_featured === true &&
        Array.isArray(c.body.tech_stack) &&
        c.body.tech_stack[0] === 'Workers'
    )
  );
  assert.equal(projectForm.elements.id.value, '');

  projectForm.elements.id.value = '88';
  await fireEvent(document.getElementById('project-reset'), 'click');
  assert.equal(projectForm.elements.id.value, '');

  // 6. Link form: edit -> PUT -> clears hidden id
  sandbox.editLink(20);
  const linkForm = document.getElementById('link-form');
  assert.equal(linkForm.elements.id.value, '20');
  await fireEvent(linkForm, 'submit');
  assert.ok(apiCalls.some((c) => c.url === '/api/admin/links/20' && c.method === 'PUT'));
  assert.equal(linkForm.elements.id.value, '');

  linkForm.elements.id.value = '77';
  await fireEvent(document.getElementById('link-reset'), 'click');
  assert.equal(linkForm.elements.id.value, '');

  // 7. Score form: edit -> PUT -> clears hidden id + search
  sandbox.editScore(30);
  const scoreForm = document.getElementById('score-admin-form');
  assert.equal(scoreForm.elements.id.value, '30');
  await fireEvent(scoreForm, 'submit');
  assert.ok(apiCalls.some((c) => c.url === '/api/admin/scores/30' && c.method === 'PUT' && c.body.score === 980));
  assert.equal(scoreForm.elements.id.value, '');

  scoreForm.elements.id.value = '66';
  await fireEvent(document.getElementById('score-reset'), 'click');
  assert.equal(scoreForm.elements.id.value, '');

  document.getElementById('scores-search').value = 'Nora';
  await fireEvent(document.getElementById('scores-search-btn'), 'click');
  assert.ok(apiCalls.some((c) => c.url === '/api/admin/scores?limit=200&offset=0&q=Nora'));

  document.getElementById('scores-search').value = 'Arian';
  await fireEvent(document.getElementById('scores-search'), 'keydown', { key: 'Enter' });
  assert.ok(apiCalls.some((c) => c.url === '/api/admin/scores?limit=200&offset=0&q=Arian'));

  // Pagination next/prev updates offset and button disabled states
  assert.equal(document.getElementById('scores-prev').disabled, true);
  assert.equal(document.getElementById('scores-next').disabled, false);
  await fireEvent(document.getElementById('scores-next'), 'click');
  assert.ok(apiCalls.some((c) => c.url === '/api/admin/scores?limit=200&offset=200&q=Arian'));
  assert.equal(document.getElementById('scores-prev').disabled, false);
  assert.equal(document.getElementById('scores-next').disabled, true);
  await fireEvent(document.getElementById('scores-prev'), 'click');
  assert.ok(apiCalls.some((c) => c.url === '/api/admin/scores?limit=200&offset=0&q=Arian'));

  // Delete score & language items
  await sandbox.delItem('scores', 30);
  assert.ok(apiCalls.some((c) => c.url === '/api/admin/scores/30' && c.method === 'DELETE'));
  await sandbox.delItem('languages', 3);
  assert.ok(apiCalls.some((c) => c.url === '/api/admin/languages/3' && c.method === 'DELETE'));

  // 8. Logout
  await fireEvent(document.getElementById('btn-logout'), 'click');
  assert.ok(apiCalls.some((c) => c.url === '/api/admin/logout' && c.method === 'POST'));
  assert.equal(getReloadCount(), 1);
});

test('Admin UI (authenticated): API errors notify gracefully without unhandled rejections', async () => {
  const sample = createSampleBootstrap();
  let failWrites = false;

  const mounted = await mountAdminScript({
    authenticated: true,
    fetchImpl: async (url, opts = {}) => {
      if (url === '/api/admin/bootstrap' && !failWrites) return jsonHttpResponse(sample);
      if (failWrites) {
        return jsonHttpResponse({ error: `Simulated failure on ${opts.method || 'GET'} ${url}` }, 500);
      }
      return jsonHttpResponse({ ok: true });
    }
  });

  const { document, sandbox, fireEvent, getReloadCount, runTimers } = mounted;
  const globalMsg = document.getElementById('global-msg');
  failWrites = true;

  const forms = [
    'profile-form',
    'language-form',
    'resume-form',
    'project-form',
    'link-form',
    'score-admin-form'
  ];

  for (const formId of forms) {
    globalMsg.textContent = '';
    const form = document.getElementById(formId);
    await fireEvent(form, 'submit');
    assert.match(globalMsg.textContent, /Simulated failure/, `Expected notify() error message for ${formId}`);
  }

  // Logout failure notifies cleanly without reloading
  globalMsg.textContent = '';
  await fireEvent(document.getElementById('btn-logout'), 'click');
  assert.match(globalMsg.textContent, /Simulated failure/);
  assert.equal(getReloadCount(), 0);

  // delItem failure notifies cleanly
  globalMsg.textContent = '';
  await sandbox.delItem('languages', 1);
  assert.match(globalMsg.textContent, /Simulated failure/);

  // Nonexistent edit IDs must be safe no-ops
  sandbox.editResume(9999);
  sandbox.editLanguage(9999);
  sandbox.editProject(9999);
  sandbox.editLink(9999);
  sandbox.editScore(9999);

  // Initial bootstrap failure also calls notify() without crashing
  const bootFailMounted = await mountAdminScript({
    authenticated: true,
    fetchImpl: async () => jsonHttpResponse({ error: 'Bootstrap unauthorized' }, 401)
  });
  assert.match(bootFailMounted.document.getElementById('global-msg').textContent, /Bootstrap unauthorized/);
});
