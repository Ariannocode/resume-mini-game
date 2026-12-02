import { createSpriteSheet } from '../sprites.js';

const W = 640;
const H = 400;
const PLAYER_Y = 356;

export class PacketHeroGame {
  constructor({ canvas, onHudUpdate, onGameOver, i18n }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.sprites = createSpriteSheet();
    this.onHudUpdate = onHudUpdate;
    this.onGameOver = onGameOver;
    this.i18n = i18n || {};

    this.state = 'idle'; // idle | playing | gameover
    this.rafId = null;
    this.lastTime = 0;
    this.gameToken = null;
    this.audioCtx = null;

    this.keys = { left: false, right: false };
    this.pointerActive = false;
    this.pointerTargetX = W / 2;

    this.resetWorld();
    this.bindInputs();
    this.drawIdleFrame();
  }

  resetWorld() {
    this.player = { x: W / 2, y: PLAYER_Y, w: 32, h: 32, speed: 340 };
    this.score = 0;
    this.wave = 1;
    this.lives = 3;
    this.combo = 0;
    this.maxCombo = 0;
    this.threatsBlocked = 0;

    this.bullets = [];
    this.entities = [];
    this.particles = [];
    this.popups = [];
    this.boss = null;

    this.fireTimer = 0;
    this.spawnTimer = 0.7;
    this.overclockTimer = 0;
    this.shakeTimer = 0;
    this.bannerText = '';
    this.bannerTimer = 0;
    this.nextBossScore = 250;
    this.scrollOffset = 0;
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
    window.addEventListener('keydown', (e) => {
      if (this.state !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.keys.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.keys.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = false;
      }
    });

    const mapPointerX = (clientX) => {
      const rect = this.canvas.getBoundingClientRect();
      const ratio = W / Math.max(rect.width, 1);
      return Math.max(20, Math.min(W - 20, (clientX - rect.left) * ratio));
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.state !== 'playing') return;
      this.pointerActive = true;
      this.pointerTargetX = mapPointerX(e.clientX);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.state !== 'playing' || !this.pointerActive) return;
      this.pointerTargetX = mapPointerX(e.clientX);
    });

    window.addEventListener('pointerup', () => {
      this.pointerActive = false;
    });
  }

  setTouchDirection(dir, active) {
    if (dir === 'left') this.keys.left = active;
    if (dir === 'right') this.keys.right = active;
  }

  async start() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.resetWorld();
    this.state = 'playing';
    this.gameToken = null;
    this.syncHud();

    // Fetch anti-tamper game session token asynchronously
    fetch('/api/game/start', { method: 'POST' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.gameToken) this.gameToken = d.gameToken;
      })
      .catch(() => {});

    this.beep(520, 0.08, 'square');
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

  syncHud() {
    if (!this.onHudUpdate) return;
    this.onHudUpdate({
      score: this.score,
      wave: this.wave,
      lives: this.lives,
      combo: Math.max(1, Math.min(5, 1 + Math.floor(this.combo / 3)))
    });
  }

  showBanner(text, duration = 2.0) {
    this.bannerText = text;
    this.bannerTimer = duration;
  }

  spawnParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= 45) this.particles.shift();
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 110;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.35 + Math.random() * 0.2,
        size: Math.random() > 0.5 ? 4 : 3,
        color
      });
    }
  }

  addPopup(x, y, text, color) {
    this.popups.push({ x, y, text, color, life: 0.85 });
  }

  spawnEntity() {
    const roll = Math.random();
    let kind = 'sqli';
    let friendly = false;
    let powerup = false;
    let hp = 1;
    let speed = 82 + this.wave * 11 + Math.random() * 35;
    let label = 'SQLi';

    if (roll < 0.24) {
      kind = 'sqli';
      label = 'SQLi';
    } else if (roll < 0.48) {
      kind = 'ddos';
      label = 'DDoS';
      speed += 22;
    } else if (roll < 0.65) {
      kind = 'zeroday';
      label = '0-DAY';
      hp = 2;
    } else if (roll < 0.8) {
      kind = 'ok200';
      friendly = true;
      label = '200 OK';
      speed -= 12;
    } else if (roll < 0.94) {
      kind = 'prMerged';
      friendly = true;
      label = 'PR OK';
      speed -= 10;
    } else {
      kind = 'coffee';
      friendly = true;
      powerup = true;
      label = 'COFFEE';
    }

    this.entities.push({
      kind,
      label,
      friendly,
      powerup,
      hp,
      maxHp: hp,
      x: 34 + Math.random() * (W - 68),
      y: -24,
      w: 32,
      h: 32,
      vy: speed,
      vx: kind === 'ddos' ? (Math.random() - 0.5) * 65 : 0
    });
  }

  spawnBoss() {
    this.boss = {
      x: W / 2,
      y: 66,
      w: 64,
      h: 64,
      vx: 95 + this.wave * 8,
      hp: 10 + this.wave * 3,
      maxHp: 10 + this.wave * 3,
      shootTimer: 1.1
    };
    this.showBanner(this.i18n.bossIncoming || 'BOSS WAVE: FRIDAY DEPLOY!', 2.4);
    this.beep(180, 0.2, 'sawtooth');
  }

  update(dt) {
    this.scrollOffset = (this.scrollOffset + dt * 40) % 32;
    if (this.overclockTimer > 0) this.overclockTimer = Math.max(0, this.overclockTimer - dt);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - dt);

    // Move Player
    let moveDir = 0;
    if (this.keys.left) moveDir -= 1;
    if (this.keys.right) moveDir += 1;
    if (moveDir !== 0) {
      this.player.x += moveDir * this.player.speed * dt;
    } else if (this.pointerActive) {
      const dx = this.pointerTargetX - this.player.x;
      this.player.x += Math.sign(dx) * Math.min(Math.abs(dx), this.player.speed * 1.45 * dt);
    }
    this.player.x = Math.max(22, Math.min(W - 22, this.player.x));

    // Auto-Fire Bolts
    this.fireTimer -= dt;
    const fireInterval = this.overclockTimer > 0 ? 0.12 : 0.25;
    if (this.fireTimer <= 0) {
      this.fireTimer = fireInterval;
      if (this.overclockTimer > 0) {
        this.bullets.push({ x: this.player.x - 9, y: this.player.y - 16, vy: -440 });
        this.bullets.push({ x: this.player.x + 9, y: this.player.y - 16, vy: -440 });
      } else {
        this.bullets.push({ x: this.player.x, y: this.player.y - 18, vy: -420 });
      }
    }

    // Update Bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      this.bullets[i].y += this.bullets[i].vy * dt;
      if (this.bullets[i].y < -12) this.bullets.splice(i, 1);
    }

    // Spawn Wave / Boss
    if (!this.boss && this.score >= this.nextBossScore) {
      this.nextBossScore += 300;
      this.spawnBoss();
    }

    if (!this.boss) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnEntity();
        this.spawnTimer = Math.max(0.36, 1.02 - this.wave * 0.06);
      }
    } else {
      // Update Boss
      this.boss.x += this.boss.vx * dt;
      if (this.boss.x < 44 || this.boss.x > W - 44) {
        this.boss.vx *= -1;
        this.boss.x = Math.max(44, Math.min(W - 44, this.boss.x));
      }
      this.boss.shootTimer -= dt;
      if (this.boss.shootTimer <= 0) {
        this.boss.shootTimer = Math.max(0.55, 1.25 - this.wave * 0.05);
        this.entities.push({
          kind: 'sqli',
          label: 'BUG!',
          friendly: false,
          powerup: false,
          hp: 1,
          maxHp: 1,
          x: this.boss.x,
          y: this.boss.y + 30,
          w: 28,
          h: 28,
          vy: 145 + this.wave * 8,
          vx: (Math.random() - 0.5) * 90
        });
      }

      // Check Bullets hitting Boss
      for (let b = this.bullets.length - 1; b >= 0; b--) {
        const bul = this.bullets[b];
        if (Math.abs(bul.x - this.boss.x) < 30 && Math.abs(bul.y - this.boss.y) < 30) {
          this.bullets.splice(b, 1);
          this.boss.hp -= 1;
          this.spawnParticles(bul.x, bul.y, '#FFB020', 4);
          this.beep(310, 0.03);
          if (this.boss.hp <= 0) {
            this.score += 100;
            this.threatsBlocked += 1;
            this.wave += 1;
            this.spawnParticles(this.boss.x, this.boss.y, '#FF4D6D', 20);
            this.addPopup(this.boss.x, this.boss.y, '+100 BOSS!', '#FFB020');
            this.showBanner(this.i18n.bossDefeated || 'FRIDAY DEPLOY CONTAINED! +100', 2.0);
            this.boss = null;
            this.beep(660, 0.14, 'square');
            this.syncHud();
            break;
          }
        }
      }
    }

    // Update Falling Entities & Collisions
    for (let i = this.entities.length - 1; i >= 0; i--) {
      const ent = this.entities[i];
      ent.x += ent.vx * dt;
      ent.y += ent.vy * dt;
      if (ent.x < 20 || ent.x > W - 20) ent.vx *= -1;

      // Bullet vs Entity
      let removed = false;
      for (let b = this.bullets.length - 1; b >= 0; b--) {
        const bul = this.bullets[b];
        if (Math.abs(bul.x - ent.x) < 18 && Math.abs(bul.y - ent.y) < 18) {
          this.bullets.splice(b, 1);
          if (ent.friendly) {
            // Friendly Fire Penalty!
            this.entities.splice(i, 1);
            this.lives -= 1;
            this.combo = 0;
            this.shakeTimer = 0.22;
            this.spawnParticles(ent.x, ent.y, '#FF4D6D', 10);
            this.addPopup(ent.x, ent.y, '-1 LIFE!', '#FF4D6D');
            this.showBanner(this.i18n.friendlyFire || 'FRIENDLY FIRE! -1 LIFE', 1.4);
            this.beep(140, 0.14, 'sawtooth');
            this.syncHud();
            removed = true;
            break;
          } else {
            ent.hp -= 1;
            if (ent.hp <= 0) {
              const pts = ent.kind === 'zeroday' ? 25 : ent.kind === 'ddos' ? 15 : 10;
              this.score += pts;
              this.threatsBlocked += 1;
              this.combo += 1;
              if (this.combo > this.maxCombo) this.maxCombo = this.combo;
              const newWave = 1 + Math.floor(this.score / 120);
              if (newWave > this.wave && !this.boss) {
                this.wave = newWave;
                this.showBanner(`${this.i18n.waveIncoming || 'WAVE'} ${this.wave}`, 1.4);
              }
              this.spawnParticles(ent.x, ent.y, '#2EE6D6', 8);
              this.addPopup(ent.x, ent.y, `+${pts}`, '#34D399');
              this.beep(480 + Math.min(this.combo, 8) * 30, 0.05);
              this.entities.splice(i, 1);
              this.syncHud();
              removed = true;
              break;
            } else {
              this.spawnParticles(ent.x, ent.y, '#C084FC', 4);
              this.beep(360, 0.04);
            }
          }
        }
      }
      if (removed) continue;

      // Player Catch / Collision
      if (Math.abs(ent.x - this.player.x) < 26 && Math.abs(ent.y - this.player.y) < 24) {
        this.entities.splice(i, 1);
        if (ent.powerup) {
          this.lives = Math.min(3, this.lives + 1);
          this.overclockTimer = 6.0;
          this.score += 15;
          this.spawnParticles(ent.x, ent.y, '#FFB020', 12);
          this.addPopup(ent.x, ent.y, 'OVERCLOCK!', '#FFB020');
          this.showBanner(this.i18n.coffeeBoost || 'COFFEE OVERCLOCK!', 1.6);
          this.beep(740, 0.1, 'triangle');
        } else if (ent.friendly) {
          this.score += 15;
          this.addPopup(ent.x, ent.y, '+15 OK', '#34D399');
          this.beep(620, 0.06, 'triangle');
        } else {
          this.lives -= 1;
          this.combo = 0;
          this.shakeTimer = 0.25;
          this.spawnParticles(ent.x, ent.y, '#FF4D6D', 12);
          this.addPopup(ent.x, ent.y, 'BREACH! -1', '#FF4D6D');
          this.beep(120, 0.16, 'sawtooth');
        }
        this.syncHud();
        continue;
      }

      // Passed Bottom Firewall Line
      if (ent.y > H + 16) {
        this.entities.splice(i, 1);
        if (ent.friendly && !ent.powerup) {
          this.score += 15;
          this.syncHud();
        } else if (!ent.friendly) {
          this.lives -= 1;
          this.combo = 0;
          this.shakeTimer = 0.22;
          this.addPopup(ent.x, H - 24, 'LEAK! -1', '#FF4D6D');
          this.beep(130, 0.15, 'sawtooth');
          this.syncHud();
        }
      }
    }

    // Update Particles & Popups
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.y -= 28 * dt;
      pop.life -= dt;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }

    if (this.lives <= 0) {
      this.lives = 0;
      this.state = 'gameover';
      this.syncHud();
      this.render();
      if (this.onGameOver) {
        this.onGameOver({
          score: this.score,
          wave: this.wave,
          threatsBlocked: this.threatsBlocked,
          maxCombo: this.maxCombo,
          gameToken: this.gameToken
        });
      }
    }
  }

  drawIdleFrame() {
    this.ctx.fillStyle = '#06090F';
    this.ctx.fillRect(0, 0, W, H);
    this.drawGrid();
    const turret = this.sprites.turret;
    this.ctx.drawImage(turret, W / 2 - 16, PLAYER_Y - 16);
  }

  drawGrid() {
    this.ctx.strokeStyle = 'rgba(46, 61, 89, 0.28)';
    this.ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 32) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, H);
      this.ctx.stroke();
    }
    for (let y = this.scrollOffset - 32; y <= H; y += 32) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(W, y);
      this.ctx.stroke();
    }
    // Bottom Firewall Line
    this.ctx.fillStyle = '#2EE6D6';
    this.ctx.fillRect(0, H - 6, W, 2);
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shakeTimer > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6);
    }

    ctx.fillStyle = '#06090F';
    ctx.fillRect(0, 0, W, H);
    this.drawGrid();

    // Draw Bullets
    for (const b of this.bullets) {
      ctx.fillStyle = this.overclockTimer > 0 ? '#FFB020' : '#2EE6D6';
      ctx.fillRect(b.x - 2, b.y - 8, 4, 12);
      ctx.fillStyle = '#EBF1F8';
      ctx.fillRect(b.x - 1, b.y - 8, 2, 4);
    }

    // Draw Entities
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    for (const ent of this.entities) {
      const sprite = this.sprites[ent.kind];
      if (sprite) ctx.drawImage(sprite, Math.round(ent.x - 16), Math.round(ent.y - 16));
      ctx.fillStyle = ent.powerup ? '#FFB020' : ent.friendly ? '#34D399' : '#FF4D6D';
      ctx.fillText(ent.label, ent.x, ent.y - 19);
    }

    // Draw Boss
    if (this.boss) {
      ctx.drawImage(this.sprites.boss, Math.round(this.boss.x - 32), Math.round(this.boss.y - 32));
      ctx.fillStyle = '#FF4D6D';
      ctx.fillText('FRIDAY DEPLOY', this.boss.x, this.boss.y - 38);
      // Boss HP Bar
      const barW = 120;
      const ratio = Math.max(0, this.boss.hp / this.boss.maxHp);
      ctx.fillStyle = '#161E2E';
      ctx.fillRect(this.boss.x - barW / 2, this.boss.y + 34, barW, 8);
      ctx.fillStyle = '#FFB020';
      ctx.fillRect(this.boss.x - barW / 2 + 1, this.boss.y + 35, (barW - 2) * ratio, 6);
    }

    // Draw Player Turret
    ctx.drawImage(this.sprites.turret, Math.round(this.player.x - 16), Math.round(this.player.y - 16));
    if (this.overclockTimer > 0) {
      ctx.strokeStyle = '#FFB020';
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(this.player.x - 20), Math.round(this.player.y - 20), 40, 40);
    }

    // Draw Particles
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    // Draw Floating Popups
    ctx.font = 'bold 12px monospace';
    for (const pop of this.popups) {
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }

    // Draw Banner
    if (this.bannerTimer > 0 && this.bannerText) {
      ctx.fillStyle = 'rgba(22, 30, 46, 0.9)';
      ctx.fillRect(W / 2 - 170, 14, 340, 28);
      ctx.strokeStyle = '#FFB020';
      ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 170, 14, 340, 28);
      ctx.fillStyle = '#FFB020';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(this.bannerText, W / 2, 32);
    }

    ctx.restore();
  }
}
