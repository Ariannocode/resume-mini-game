import { createSpriteSheet } from '../sprites.js';

const W = 420;
const H = 580;
const GRAVITY = 720;

const BG_CODE_LINES = [
  'const patch = await deployEdge(worker);',
  'if (err) throw new BugError(0xFA);',
  'SELECT id, score FROM scores LIMIT 10;',
  'export default { async fetch(req, env) {} };',
  'crypto.subtle.verify("HMAC", key, sig);',
  'while (server.uptime > 0) slice(bugs);',
  'HTTP/2 200 OK // edge-cache: HIT',
  'git commit -m "fix: squash crimson bug"',
  'for (const p of packets) validate(p);',
  'const token = issueGameToken(secret);',
  'try { parseCookies(header); } catch {}',
  'return new Response(html, { status: 200 });'
];

const THREATS = ['bug', 'warning', 'zap'];
const HEALTHY = ['python', 'php', 'codeTag', 'django'];
const CYBER_FALLBACK_THEME = {
  bg: '#0D111A',
  surface: '#171C28',
  mint: '#68F2A5',
  cyan: '#76E4F7',
  white: '#F3F6FA',
  crimson: '#F05252'
};

function segmentHitsCircle(x1, y1, x2, y2, cx, cy, r) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  let t = 0;
  if (lenSq > 0) {
    t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / lenSq));
  }
  const px = x1 + t * dx;
  const py = y1 + t * dy;
  const distX = cx - px;
  const distY = cy - py;
  return distX * distX + distY * distY <= r * r;
}

function readActiveThemeColors() {
  const root = typeof document !== 'undefined' ? document.documentElement : null;
  const style = root && typeof getComputedStyle === 'function' ? getComputedStyle(root) : null;
  const readVar = (name, fallback) => style?.getPropertyValue(name)?.trim() || fallback;
  return {
    key: root?.getAttribute('data-theme') || '',
    bg: readVar('--bg', CYBER_FALLBACK_THEME.bg),
    surface: readVar('--surface', CYBER_FALLBACK_THEME.surface),
    mint: readVar('--mint', CYBER_FALLBACK_THEME.mint),
    cyan: readVar('--cyan', CYBER_FALLBACK_THEME.cyan),
    white: readVar('--white', CYBER_FALLBACK_THEME.white),
    crimson: readVar('--crimson', CYBER_FALLBACK_THEME.crimson)
  };
}

function mapCanvasPointer(canvas, width, height, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = width / Math.max(rect.width, 1);
  const scaleY = height / Math.max(rect.height, 1);
  return {
    x: Math.max(0, Math.min(width, (clientX - rect.left) * scaleX)),
    y: Math.max(0, Math.min(height, (clientY - rect.top) * scaleY))
  };
}

function pushParticlesBurst(particles, x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    if (particles.length >= 40) particles.shift();
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 140;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: 0.35 + Math.random() * 0.25,
      size: Math.random() > 0.45 ? 4 : 3,
      color
    });
  }
}

function pushSplitHalves(halves, ent) {
  if (halves.length >= 16) halves.splice(0, 2);
  const baseVy = Math.min(ent.vy, -80);
  halves.push(
    {
      kind: ent.kind,
      side: 0,
      x: ent.x - 6,
      y: ent.y,
      w: ent.w,
      h: ent.h,
      vx: ent.vx - 95,
      vy: baseVy,
      rot: ent.rot,
      rotSpeed: -3.6,
      life: 0.9
    },
    {
      kind: ent.kind,
      side: 1,
      x: ent.x + 6,
      y: ent.y,
      w: ent.w,
      h: ent.h,
      vx: ent.vx + 95,
      vy: baseVy,
      rot: ent.rot,
      rotSpeed: 3.6,
      life: 0.9
    }
  );
}

function stepEffects(world, dt, stageHeight) {
  for (let i = world.trail.length - 1; i >= 0; i--) {
    world.trail[i].life -= dt;
    if (world.trail[i].life <= 0) world.trail.splice(i, 1);
  }
  for (let i = world.halves.length - 1; i >= 0; i--) {
    const h = world.halves[i];
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    h.vy += GRAVITY * dt;
    h.rot += h.rotSpeed * dt;
    h.life -= dt;
    if (h.life <= 0 || h.y > stageHeight + 60) world.halves.splice(i, 1);
  }
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const p = world.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += GRAVITY * 0.45 * dt;
    p.life -= dt;
    if (p.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.popups.length - 1; i >= 0; i--) {
    const pop = world.popups[i];
    pop.y -= 34 * dt;
    pop.life -= dt;
    if (pop.life <= 0) world.popups.splice(i, 1);
  }
}

function drawArcadeLayer(ctx, { sprites, entities, halves, particles, popups, trail, theme }) {
  for (const ent of entities) {
    const sprite = sprites[ent.kind];
    if (!sprite) continue;
    ctx.save();
    ctx.translate(Math.round(ent.x), Math.round(ent.y));
    ctx.rotate(ent.rot);
    ctx.drawImage(sprite, Math.round(-sprite.width / 2), Math.round(-sprite.height / 2));
    ctx.restore();
  }

  for (const half of halves) {
    const sprite = sprites[half.kind];
    if (!sprite) continue;
    const hw = Math.floor(sprite.width / 2);
    const sx = half.side === 0 ? 0 : hw;
    ctx.save();
    ctx.globalAlpha = Math.max(0.15, half.life);
    ctx.translate(Math.round(half.x), Math.round(half.y));
    ctx.rotate(half.rot);
    ctx.drawImage(sprite, sx, 0, hw, sprite.height, Math.round(-hw / 2), Math.round(-sprite.height / 2), hw, sprite.height);
    ctx.restore();
  }

  for (const p of particles) {
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }

  if (trail.length >= 2) {
    ctx.save();
    ctx.lineCap = 'square';
    for (let i = 1; i < trail.length; i++) {
      const prev = trail[i - 1];
      const curr = trail[i];
      const t = i / trail.length;
      ctx.strokeStyle = theme.cyan;
      ctx.lineWidth = Math.max(2, Math.round(t * 10));
      ctx.globalAlpha = Math.min(1, curr.life * 7);
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();

      ctx.strokeStyle = theme.white;
      ctx.lineWidth = Math.max(1, Math.round(t * 4));
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.font = 'bold 13px Consolas, ui-monospace, monospace';
  ctx.textAlign = 'center';
  for (const pop of popups) {
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
  }
}

function playSynthTone(owner, freq, duration = 0.06, type = 'square', gainVal = 0.03) {
  if (owner.muted) return;
  try {
    if (!owner.audioCtx) {
      const AudioCls = window.AudioContext || window.webkitAudioContext;
      if (!AudioCls) return;
      owner.audioCtx = new AudioCls();
    }
    if (owner.audioCtx.state === 'suspended') {
      owner.audioCtx.resume();
    }
    const osc = owner.audioCtx.createOscillator();
    const gain = owner.audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, owner.audioCtx.currentTime);
    gain.gain.setValueAtTime(gainVal, owner.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, owner.audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(owner.audioCtx.destination);
    osc.start();
    osc.stop(owner.audioCtx.currentTime + duration);
  } catch {
    // Ignore audio blocks
  }
}

export class BugNinjaGame {
  constructor({ canvas, onHudUpdate, onGameOver, onStateChange, i18n, muted = false }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.sprites = createSpriteSheet();
    this.onHudUpdate = onHudUpdate;
    this.onGameOver = onGameOver;
    this.onStateChange = onStateChange;
    this.i18n = i18n || {};
    this.muted = Boolean(muted);
    this.reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)') || null;

    this.state = 'idle'; // idle | playing | paused | gameover
    this.rafId = null;
    this.lastTime = 0;
    this.gameToken = null;
    this.audioCtx = null;

    this.pointerActive = false;
    this.prevPointer = null;
    this.trail = [];
    this.themeKey = null;
    this.theme = this.readThemeColors();

    this.resetWorld();
    this.bindInputs();
    this.drawIdleFrame();
  }

  /** Reads active CSS theme tokens with cyber-dark fallbacks for Canvas rendering. */
  readThemeColors() {
    const colors = readActiveThemeColors();
    this.themeKey = colors.key;
    return colors;
  }

  getThemeColors() {
    const key = typeof document !== 'undefined' ? document.documentElement?.getAttribute('data-theme') || '' : '';
    if (!this.theme || key !== this.themeKey) {
      this.theme = this.readThemeColors();
    }
    return this.theme;
  }

  setMuted(val) {
    this.muted = Boolean(val);
  }

  resetWorld() {
    const theme = this.getThemeColors();
    this.score = 0;
    this.wave = 1;
    this.lives = 3;
    this.combo = 0;
    this.maxCombo = 0;
    this.bugsSliced = 0;

    this.entities = [];
    this.halves = [];
    this.particles = [];
    this.popups = [];
    this.trail = [];

    this.spawnTimer = 0.45;
    this.shakeTimer = 0;
    this.flashTimer = 0;
    this.flashColor = theme.crimson;
    this.codeScroll = 0;
    this.elapsed = 0;
  }

  beep(freq, duration = 0.06, type = 'square', gainVal = 0.03) {
    playSynthTone(this, freq, duration, type, gainVal);
  }

  bindInputs() {
    const pushTrailPoint = (pt) => {
      this.trail.push({ x: pt.x, y: pt.y, life: 0.14 });
      if (this.trail.length > 14) this.trail.shift();
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.state === 'paused') {
        e.preventDefault();
        this.resume();
        return;
      }
      if (this.state !== 'playing') return;
      e.preventDefault();
      this.pointerActive = true;
      const pt = mapCanvasPointer(this.canvas, W, H, e.clientX, e.clientY);
      this.prevPointer = pt;
      pushTrailPoint(pt);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.state !== 'playing' || !this.pointerActive) return;
      e.preventDefault();
      const pt = mapCanvasPointer(this.canvas, W, H, e.clientX, e.clientY);
      if (this.prevPointer) {
        const dx = pt.x - this.prevPointer.x;
        const dy = pt.y - this.prevPointer.y;
        if (dx * dx + dy * dy >= 9) {
          this.checkSlice(this.prevPointer.x, this.prevPointer.y, pt.x, pt.y);
          pushTrailPoint(pt);
          this.prevPointer = pt;
        }
      } else {
        this.prevPointer = pt;
        pushTrailPoint(pt);
      }
    });

    const endSlash = () => {
      this.pointerActive = false;
      this.prevPointer = null;
    };

    window.addEventListener('pointerup', endSlash);
    window.addEventListener('pointercancel', endSlash);
    window.addEventListener('blur', endSlash);

    window.addEventListener('keydown', (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if ((e.key.toLowerCase() === 'p' || e.code === 'KeyP') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (this.state === 'playing' || this.state === 'paused') {
          e.preventDefault();
          this.togglePause();
        }
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === 'playing') {
        this.pause();
      }
    });
  }

  notifyState() {
    if (this.onStateChange) this.onStateChange(this.state);
  }

  startLoop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.lastTime = performance.now();
    const tick = (now) => {
      if (this.state !== 'playing') return;
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;
      this.update(dt);
      this.render();
      if (this.state === 'playing') {
        this.rafId = requestAnimationFrame(tick);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  async start() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.theme = this.readThemeColors();
    this.resetWorld();
    this.pointerActive = false;
    this.prevPointer = null;
    this.state = 'playing';
    this.gameToken = null;
    this.syncHud();
    this.notifyState();

    fetch('/api/game/start', { method: 'POST' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.gameToken) this.gameToken = d.gameToken;
      })
      .catch(() => {});

    this.beep(520, 0.08, 'square');
    this.startLoop();
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.pointerActive = false;
    this.prevPointer = null;
    this.render();
    this.beep(260, 0.05, 'square', 0.02);
    this.notifyState();
  }

  resume() {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.beep(440, 0.06, 'square', 0.02);
    this.notifyState();
    this.startLoop();
  }

  togglePause() {
    if (this.state === 'playing') this.pause();
    else if (this.state === 'paused') this.resume();
  }

  syncHud() {
    if (!this.onHudUpdate) return;
    this.onHudUpdate({
      score: this.score,
      wave: this.wave,
      lives: this.lives,
      combo: this.combo
    });
  }

  spawnParticles(x, y, color, count = 10) {
    pushParticlesBurst(this.particles, x, y, color, count);
  }

  addPopup(x, y, text, color) {
    if (this.popups.length >= 16) this.popups.shift();
    this.popups.push({ x, y, text, color, life: 0.8 });
  }

  spawnBurst() {
    const count = Math.min(3, 1 + Math.floor(Math.random() * (1 + Math.min(2, Math.floor(this.wave / 2)))));
    let spawnedThreat = false;

    for (let i = 0; i < count; i++) {
      const forceThreat = i === count - 1 && !spawnedThreat;
      const isThreat = forceThreat || Math.random() < 0.68;
      if (isThreat) spawnedThreat = true;

      const kind = isThreat
        ? THREATS[Math.floor(Math.random() * THREATS.length)]
        : HEALTHY[Math.floor(Math.random() * HEALTHY.length)];

      const sprite = this.sprites[kind];
      const w = sprite ? sprite.width : 48;
      const h = sprite ? sprite.height : 48;
      const x = 44 + Math.random() * (W - 88);
      const centerBias = (W / 2 - x) * (0.45 + Math.random() * 0.45);
      const vy = -(610 + Math.random() * 140 + Math.min(80, this.wave * 8));

      this.entities.push({
        kind,
        isThreat,
        x,
        y: H + 28 + i * 18,
        w,
        h,
        hitRadius: Math.max(24, w * 0.56),
        vx: centerBias + (Math.random() - 0.5) * 70,
        vy,
        rot: (Math.random() - 0.5) * 0.3,
        rotSpeed: (Math.random() - 0.5) * 2.4,
        peaked: false
      });
    }
  }

  checkSlice(x1, y1, x2, y2) {
    const theme = this.getThemeColors();
    let hitInSwipe = 0;
    for (let i = this.entities.length - 1; i >= 0; i--) {
      const ent = this.entities[i];
      if (!segmentHitsCircle(x1, y1, x2, y2, ent.x, ent.y, ent.hitRadius)) continue;

      this.entities.splice(i, 1);
      this.spawnSplitHalves(ent);

      if (ent.isThreat) {
        hitInSwipe += 1;
        this.bugsSliced += 1;
        this.combo += 1;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;
        const pts = 10 + (hitInSwipe >= 2 ? 5 : 0);
        this.score += pts;
        this.wave = 1 + Math.floor(this.score / 100);

        this.spawnParticles(ent.x, ent.y, theme.crimson, 7);
        this.spawnParticles(ent.x, ent.y, theme.cyan, 5);
        this.addPopup(ent.x, ent.y - 12, `+${pts}`, theme.mint);
        this.beep(520 + Math.min(this.combo, 8) * 35, 0.055, 'square');
      } else {
        this.lives -= 1;
        this.combo = 0;
        this.shakeTimer = 0.25;
        this.flashTimer = 0.16;
        this.flashColor = theme.crimson;

        this.spawnParticles(ent.x, ent.y, theme.mint, 6);
        this.spawnParticles(ent.x, ent.y, theme.crimson, 6);
        this.addPopup(ent.x, ent.y - 12, this.i18n.healthyHit || '-1 HEART!', theme.crimson);
        this.beep(130, 0.16, 'sawtooth');
      }
      this.syncHud();
    }
  }

  spawnSplitHalves(ent) {
    pushSplitHalves(this.halves, ent);
  }

  update(dt) {
    this.elapsed += dt;
    this.codeScroll = (this.codeScroll + dt * 18) % 24;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);

    // Spawn bursts
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnBurst();
      this.spawnTimer = Math.max(0.65, 1.45 - this.wave * 0.08);
    }

    // Update entities
    for (let i = this.entities.length - 1; i >= 0; i--) {
      const ent = this.entities[i];
      ent.x += ent.vx * dt;
      ent.y += ent.vy * dt;
      ent.vy += GRAVITY * dt;
      ent.rot += ent.rotSpeed * dt;
      if (ent.vy > 0) ent.peaked = true;

      if (ent.x < 26 || ent.x > W - 26) {
        ent.vx *= -0.8;
        ent.x = Math.max(26, Math.min(W - 26, ent.x));
      }

      if (ent.peaked && ent.y > H + 42) {
        this.entities.splice(i, 1);
        if (ent.isThreat) {
          const theme = this.getThemeColors();
          this.lives -= 1;
          this.combo = 0;
          this.shakeTimer = 0.2;
          this.addPopup(Math.max(48, Math.min(W - 48, ent.x)), H - 24, this.i18n.missedBug || 'MISSED!', theme.crimson);
          this.beep(150, 0.14, 'sawtooth');
          this.syncHud();
        }
      }
    }

    stepEffects(this, dt, H);

    if (this.lives <= 0) {
      this.lives = 0;
      this.state = 'gameover';
      this.pointerActive = false;
      this.prevPointer = null;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.syncHud();
      this.render();
      this.notifyState();
      if (this.onGameOver) {
        this.onGameOver({
          score: this.score,
          wave: this.wave,
          threatsBlocked: this.bugsSliced,
          bugsSliced: this.bugsSliced,
          maxCombo: this.maxCombo,
          gameToken: this.gameToken
        });
      }
    }
  }

  drawBackground(ctx) {
    const theme = this.getThemeColors();
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle pixel grid
    ctx.save();
    ctx.strokeStyle = theme.white;
    ctx.globalAlpha = 0.035;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 24) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let y = 0; y <= H; y += 24) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    // Faint scrolling code lines
    ctx.font = '12px Consolas, ui-monospace, monospace';
    ctx.textAlign = 'left';
    for (let i = 0; i < 26; i++) {
      const line = BG_CODE_LINES[i % BG_CODE_LINES.length];
      const y = i * 24 - this.codeScroll + 16;
      ctx.fillStyle = i % 2 === 0 ? theme.mint : theme.cyan;
      ctx.globalAlpha = i % 2 === 0 ? 0.065 : 0.055;
      ctx.fillText(line, 14 + (i % 3) * 10, y);
    }
    ctx.restore();
  }

  drawIdleFrame() {
    const ctx = this.ctx;
    this.drawBackground(ctx);
    const bug = this.sprites.bug;
    const py = this.sprites.python;
    if (bug) ctx.drawImage(bug, W * 0.28 - bug.width / 2, H * 0.34);
    if (py) ctx.drawImage(py, W * 0.72 - py.width / 2, H * 0.42);
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shakeTimer > 0 && !this.reducedMotionQuery?.matches) {
      ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }

    this.drawBackground(ctx);

    const theme = this.getThemeColors();
    drawArcadeLayer(ctx, {
      sprites: this.sprites,
      entities: this.entities,
      halves: this.halves,
      particles: this.particles,
      popups: this.popups,
      trail: this.trail,
      theme
    });

    // Error flash
    if (this.flashTimer > 0) {
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = this.flashTimer * 1.4;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    // Pause banner
    if (this.state === 'paused') {
      ctx.save();
      ctx.fillStyle = theme.bg;
      ctx.globalAlpha = 0.78;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.fillStyle = theme.surface;
      ctx.fillRect(W / 2 - 120, H / 2 - 36, 240, 72);
      ctx.strokeStyle = theme.mint;
      ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 120, H / 2 - 36, 240, 72);
      ctx.fillStyle = theme.mint;
      ctx.font = 'bold 16px Consolas, ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.i18n.pausedBadge || 'PAUSED', W / 2, H / 2 - 4);
      ctx.fillStyle = theme.cyan;
      ctx.font = '11px Consolas, ui-monospace, monospace';
      ctx.fillText(this.i18n.pausedHint || 'PRESS P TO RESUME', W / 2, H / 2 + 18);
      ctx.restore();
    }

    ctx.restore();
  }
}

const TEASER_W = 420;
const TEASER_H = 140;

/** Interactive frameless home-page bug teaser reusing Bug Ninja sprites and slash physics. */
export class HomeBugTeaser {
  constructor({ canvas, sprites, onBugHit, i18n, muted = false }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.sprites = sprites || createSpriteSheet();
    this.onBugHit = onBugHit;
    this.i18n = i18n || {};
    this.muted = Boolean(muted);
    this.reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)') || null;

    this.active = false;
    this.rafId = null;
    this.hitTimer = null;
    this.lastTime = 0;
    this.audioCtx = null;
    this.pointerActive = false;
    this.prevPointer = null;
    this.triggered = false;
    this.theme = readActiveThemeColors();

    this.resetWorld();
    this.bindInputs();
  }

  setMuted(val) {
    this.muted = Boolean(val);
  }

  getThemeColors() {
    const key = typeof document !== 'undefined' ? document.documentElement?.getAttribute('data-theme') || '' : '';
    if (!this.theme || key !== this.theme.key) {
      this.theme = readActiveThemeColors();
    }
    return this.theme;
  }

  resetWorld() {
    this.entities = [];
    this.halves = [];
    this.particles = [];
    this.popups = [];
    this.trail = [];
    this.spawnTimer = 0.05;
    this.triggered = false;

    if (this.reducedMotionQuery?.matches) {
      THREATS.forEach((kind, idx) => {
        const sprite = this.sprites[kind];
        const w = sprite ? sprite.width : 48;
        const h = sprite ? sprite.height : 48;
        this.entities.push({
          kind,
          isThreat: true,
          x: 110 + idx * 100,
          y: 74,
          w,
          h,
          hitRadius: Math.max(26, w * 0.6),
          vx: 0,
          vy: 0,
          rot: 0,
          rotSpeed: 0,
          peaked: false
        });
      });
    }
  }

  bindInputs() {
    const pushTrailPoint = (pt) => {
      this.trail.push({ x: pt.x, y: pt.y, life: 0.14 });
      if (this.trail.length > 14) this.trail.shift();
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.active) return;
      e.preventDefault();
      this.pointerActive = true;
      const pt = mapCanvasPointer(this.canvas, TEASER_W, TEASER_H, e.clientX, e.clientY);
      this.prevPointer = pt;
      pushTrailPoint(pt);
      this.checkSlice(pt.x, pt.y, pt.x, pt.y);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.active || !this.pointerActive) return;
      e.preventDefault();
      const pt = mapCanvasPointer(this.canvas, TEASER_W, TEASER_H, e.clientX, e.clientY);
      if (this.prevPointer) {
        const dx = pt.x - this.prevPointer.x;
        const dy = pt.y - this.prevPointer.y;
        if (dx * dx + dy * dy >= 9) {
          this.checkSlice(this.prevPointer.x, this.prevPointer.y, pt.x, pt.y);
          pushTrailPoint(pt);
          this.prevPointer = pt;
        }
      } else {
        this.prevPointer = pt;
        pushTrailPoint(pt);
      }
    });

    const endSlash = () => {
      this.pointerActive = false;
      this.prevPointer = null;
    };

    window.addEventListener('pointerup', endSlash);
    window.addEventListener('pointercancel', endSlash);
    window.addEventListener('blur', endSlash);

    document.addEventListener('visibilitychange', () => {
      if (!this.active) return;
      if (document.hidden && this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      } else if (!document.hidden && !this.rafId) {
        this.startLoop();
      }
    });
  }

  spawnBurst() {
    const count = Math.random() < 0.45 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      if (this.entities.length >= 5) break;
      const kind = THREATS[Math.floor(Math.random() * THREATS.length)];
      const sprite = this.sprites[kind];
      const w = sprite ? sprite.width : 48;
      const h = sprite ? sprite.height : 48;
      const x = 46 + Math.random() * (TEASER_W - 92);
      const centerBias = (TEASER_W / 2 - x) * (0.4 + Math.random() * 0.45);
      const vy = -(385 + Math.random() * 60);

      this.entities.push({
        kind,
        isThreat: true,
        x,
        y: TEASER_H + 22 + i * 14,
        w,
        h,
        hitRadius: Math.max(26, w * 0.6),
        vx: centerBias + (Math.random() - 0.5) * 60,
        vy,
        rot: (Math.random() - 0.5) * 0.3,
        rotSpeed: (Math.random() - 0.5) * 2.4,
        peaked: false
      });
    }
  }

  checkSlice(x1, y1, x2, y2) {
    const theme = this.getThemeColors();
    let slicedAny = false;
    for (let i = this.entities.length - 1; i >= 0; i--) {
      const ent = this.entities[i];
      if (!segmentHitsCircle(x1, y1, x2, y2, ent.x, ent.y, ent.hitRadius)) continue;
      this.entities.splice(i, 1);
      pushSplitHalves(this.halves, ent);
      pushParticlesBurst(this.particles, ent.x, ent.y, theme.crimson, 7);
      pushParticlesBurst(this.particles, ent.x, ent.y, theme.cyan, 5);
      if (this.popups.length >= 16) this.popups.shift();
      this.popups.push({ x: ent.x, y: Math.max(18, ent.y - 12), text: this.i18n.bugHit || '+10', color: theme.mint, life: 0.7 });
      slicedAny = true;
    }

    if (slicedAny) {
      playSynthTone(this, 560, 0.055, 'square');
      if (!this.triggered) {
        this.triggered = true;
        if (this.hitTimer) clearTimeout(this.hitTimer);
        this.hitTimer = setTimeout(() => {
          this.hitTimer = null;
          if (this.active && this.onBugHit) this.onBugHit();
        }, 320);
      }
    }
  }

  startLoop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.lastTime = performance.now();
    const tick = (now) => {
      if (!this.active) return;
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;
      this.update(dt);
      this.render();
      if (this.active) {
        this.rafId = requestAnimationFrame(tick);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  start() {
    if (this.active) return;
    this.active = true;
    this.theme = readActiveThemeColors();
    this.resetWorld();
    this.render();
    if (!document.hidden) {
      this.startLoop();
    }
  }

  stop() {
    this.active = false;
    this.pointerActive = false;
    this.prevPointer = null;
    if (this.hitTimer) {
      clearTimeout(this.hitTimer);
      this.hitTimer = null;
    }
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  update(dt) {
    if (!this.reducedMotionQuery?.matches) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && !this.triggered) {
        this.spawnBurst();
        this.spawnTimer = 0.95 + Math.random() * 0.55;
      }

      for (let i = this.entities.length - 1; i >= 0; i--) {
        const ent = this.entities[i];
        ent.x += ent.vx * dt;
        ent.y += ent.vy * dt;
        ent.vy += GRAVITY * dt;
        ent.rot += ent.rotSpeed * dt;
        if (ent.vy > 0) ent.peaked = true;

        if (ent.x < 26 || ent.x > TEASER_W - 26) {
          ent.vx *= -0.8;
          ent.x = Math.max(26, Math.min(TEASER_W - 26, ent.x));
        }

        if (ent.peaked && ent.y > TEASER_H + 34) {
          this.entities.splice(i, 1);
        }
      }
    }

    stepEffects(this, dt, TEASER_H);
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, TEASER_W, TEASER_H);
    drawArcadeLayer(ctx, {
      sprites: this.sprites,
      entities: this.entities,
      halves: this.halves,
      particles: this.particles,
      popups: this.popups,
      trail: this.trail,
      theme: this.getThemeColors()
    });
  }
}
