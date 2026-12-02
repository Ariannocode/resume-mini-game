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

export class BugNinjaGame {
  constructor({ canvas, onHudUpdate, onGameOver, onStateChange, i18n }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.sprites = createSpriteSheet();
    this.onHudUpdate = onHudUpdate;
    this.onGameOver = onGameOver;
    this.onStateChange = onStateChange;
    this.i18n = i18n || {};
    this.reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)') || null;

    this.state = 'idle'; // idle | playing | paused | gameover
    this.rafId = null;
    this.lastTime = 0;
    this.gameToken = null;
    this.audioCtx = null;

    this.pointerActive = false;
    this.prevPointer = null;
    this.trail = [];

    this.resetWorld();
    this.bindInputs();
    this.drawIdleFrame();
  }

  resetWorld() {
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
    this.flashColor = '#F05252';
    this.codeScroll = 0;
    this.elapsed = 0;
  }

  beep(freq, duration = 0.06, type = 'square', gainVal = 0.03) {
    try {
      if (!this.audioCtx) {
        const AudioCls = window.AudioContext || window.webkitAudioContext;
        if (!AudioCls) return;
        this.audioCtx = new AudioCls();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + duration);
    } catch {
      // Ignore audio blocks
    }
  }

  bindInputs() {
    const mapPointer = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = W / Math.max(rect.width, 1);
      const scaleY = H / Math.max(rect.height, 1);
      return {
        x: Math.max(0, Math.min(W, (clientX - rect.left) * scaleX)),
        y: Math.max(0, Math.min(H, (clientY - rect.top) * scaleY))
      };
    };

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
      const pt = mapPointer(e.clientX, e.clientY);
      this.prevPointer = pt;
      pushTrailPoint(pt);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.state !== 'playing' || !this.pointerActive) return;
      e.preventDefault();
      const pt = mapPointer(e.clientX, e.clientY);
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
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= 40) this.particles.shift();
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 140;
      this.particles.push({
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

        this.spawnParticles(ent.x, ent.y, '#F05252', 7);
        this.spawnParticles(ent.x, ent.y, '#76E4F7', 5);
        this.addPopup(ent.x, ent.y - 12, `+${pts}`, '#68F2A5');
        this.beep(520 + Math.min(this.combo, 8) * 35, 0.055, 'square');
      } else {
        this.lives -= 1;
        this.combo = 0;
        this.shakeTimer = 0.25;
        this.flashTimer = 0.16;
        this.flashColor = '#F05252';

        this.spawnParticles(ent.x, ent.y, '#68F2A5', 6);
        this.spawnParticles(ent.x, ent.y, '#F05252', 6);
        this.addPopup(ent.x, ent.y - 12, this.i18n.healthyHit || '-1 HEART!', '#F05252');
        this.beep(130, 0.16, 'sawtooth');
      }
      this.syncHud();
    }
  }

  spawnSplitHalves(ent) {
    if (this.halves.length >= 16) this.halves.splice(0, 2);
    const baseVy = Math.min(ent.vy, -80);
    this.halves.push(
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

  update(dt) {
    this.elapsed += dt;
    this.codeScroll = (this.codeScroll + dt * 18) % 24;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);

    // Decay slash trail
    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life -= dt;
      if (this.trail[i].life <= 0) this.trail.splice(i, 1);
    }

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
          this.lives -= 1;
          this.combo = 0;
          this.shakeTimer = 0.2;
          this.addPopup(Math.max(48, Math.min(W - 48, ent.x)), H - 24, this.i18n.missedBug || 'MISSED!', '#F05252');
          this.beep(150, 0.14, 'sawtooth');
          this.syncHud();
        }
      }
    }

    // Update split halves
    for (let i = this.halves.length - 1; i >= 0; i--) {
      const h = this.halves[i];
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.vy += GRAVITY * dt;
      h.rot += h.rotSpeed * dt;
      h.life -= dt;
      if (h.life <= 0 || h.y > H + 60) this.halves.splice(i, 1);
    }

    // Update particles & popups
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += GRAVITY * 0.45 * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.y -= 34 * dt;
      pop.life -= dt;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }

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
    ctx.fillStyle = '#0D111A';
    ctx.fillRect(0, 0, W, H);

    // Subtle pixel grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Faint scrolling code lines
    ctx.font = '12px Consolas, ui-monospace, monospace';
    ctx.textAlign = 'left';
    for (let i = 0; i < 26; i++) {
      const line = BG_CODE_LINES[i % BG_CODE_LINES.length];
      const y = i * 24 - this.codeScroll + 16;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(104, 242, 165, 0.065)' : 'rgba(118, 228, 247, 0.055)';
      ctx.fillText(line, 14 + (i % 3) * 10, y);
    }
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

    // Draw entities
    for (const ent of this.entities) {
      const sprite = this.sprites[ent.kind];
      if (!sprite) continue;
      ctx.save();
      ctx.translate(Math.round(ent.x), Math.round(ent.y));
      ctx.rotate(ent.rot);
      ctx.drawImage(sprite, Math.round(-sprite.width / 2), Math.round(-sprite.height / 2));
      ctx.restore();
    }

    // Draw split halves
    for (const half of this.halves) {
      const sprite = this.sprites[half.kind];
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

    // Draw pixel particles
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    // Draw tapering glowing cyan pixel slash blade
    if (this.trail.length >= 2) {
      ctx.save();
      ctx.lineCap = 'square';
      for (let i = 1; i < this.trail.length; i++) {
        const prev = this.trail[i - 1];
        const curr = this.trail[i];
        const t = i / this.trail.length;
        ctx.strokeStyle = '#76E4F7';
        ctx.lineWidth = Math.max(2, Math.round(t * 10));
        ctx.globalAlpha = Math.min(1, curr.life * 7);
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();

        ctx.strokeStyle = '#F3F6FA';
        ctx.lineWidth = Math.max(1, Math.round(t * 4));
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw floating popups
    ctx.font = 'bold 13px Consolas, ui-monospace, monospace';
    ctx.textAlign = 'center';
    for (const pop of this.popups) {
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
    }

    // Error flash
    if (this.flashTimer > 0) {
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = this.flashTimer * 1.4;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    // Pause banner
    if (this.state === 'paused') {
      ctx.fillStyle = 'rgba(13, 17, 26, 0.78)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#171C28';
      ctx.fillRect(W / 2 - 120, H / 2 - 36, 240, 72);
      ctx.strokeStyle = '#68F2A5';
      ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 120, H / 2 - 36, 240, 72);
      ctx.fillStyle = '#68F2A5';
      ctx.font = 'bold 16px Consolas, ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.i18n.pausedBadge || 'PAUSED', W / 2, H / 2 - 4);
      ctx.fillStyle = '#76E4F7';
      ctx.font = '11px Consolas, ui-monospace, monospace';
      ctx.fillText(this.i18n.pausedHint || 'PRESS P TO RESUME', W / 2, H / 2 + 18);
    }

    ctx.restore();
  }
}
