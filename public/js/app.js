import { PacketHeroGame } from './games/packet-hero.js';

const THEMES = ['cyber', 'retro-gb', 'paper-crt'];

async function init() {
  const lang = document.body.dataset.lang === 'en' ? 'en' : 'fa';

  // 1. Theme Persistence & Cycling
  const savedTheme = localStorage.getItem('ph_theme');
  if (savedTheme && THEMES.includes(savedTheme)) {
    document.documentElement.setAttribute('data-theme', savedTheme);
  }

  const cycleTheme = () => {
    const current = document.documentElement.getAttribute('data-theme') || 'cyber';
    const next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ph_theme', next);
  };

  document.getElementById('theme-toggle-btn')?.addEventListener('click', cycleTheme);

  // 2. Print / Save PDF Resume
  document.getElementById('print-cv-btn')?.addEventListener('click', () => window.print());

  // 3. Command Palette (Ctrl+K / Cmd+K)
  const cmdModal = document.getElementById('cmd-modal');
  const cmdSearch = document.getElementById('cmd-search');
  const cmdList = document.getElementById('cmd-list');
  const openCmd = () => {
    if (!cmdModal) return;
    cmdModal.showModal();
    if (cmdSearch) {
      cmdSearch.value = '';
      cmdSearch.focus();
    }
  };
  document.getElementById('cmd-open-btn')?.addEventListener('click', openCmd);
  document.getElementById('cmd-close-btn')?.addEventListener('click', () => cmdModal?.close());
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal?.open) cmdModal.close();
      else openCmd();
    }
  });

  cmdSearch?.addEventListener('input', () => {
    const q = cmdSearch.value.trim().toLowerCase();
    for (const li of cmdList?.querySelectorAll('li') || []) {
      li.classList.toggle('hidden', q && !li.textContent.toLowerCase().includes(q));
    }
  });

  cmdList?.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const action = btn.dataset.action;
    cmdModal?.close();
    if (action === 'nav' || action === 'lang') {
      window.location.href = btn.dataset.target;
    } else if (action === 'theme') {
      cycleTheme();
    } else if (action === 'print') {
      window.print();
    }
  });

  // 4. Non-blocking Visit Tracking
  try {
    const payload = JSON.stringify({ path: window.location.pathname, lang });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/visits', new Blob([payload], { type: 'application/json' }));
    } else {
      fetch('/api/visits', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
    }
  } catch {
    // Ignore telemetry errors
  }

  // 5. Boot Packet Hero Game (only on home page with Canvas)
  const canvas = document.getElementById('packet-hero-canvas');
  if (!canvas) return;

  let i18n = {};
  try {
    const res = await fetch(`/i18n/${lang}.json`);
    if (res.ok) i18n = await res.json();
  } catch {
    i18n = {};
  }

  const hudScore = document.getElementById('hud-score');
  const hudWave = document.getElementById('hud-wave');
  const hudCombo = document.getElementById('hud-combo');
  const hudLives = document.getElementById('hud-lives');
  const overlay = document.getElementById('game-overlay');
  const idleCard = document.getElementById('overlay-idle');
  const gameOverCard = document.getElementById('overlay-gameover');
  const finalScoreVal = document.getElementById('final-score-val');
  const scoreForm = document.getElementById('score-form');
  const nameInput = document.getElementById('player-name-input');
  const anonCheck = document.getElementById('anon-checkbox');
  const formMsg = document.getElementById('score-form-msg');
  const lbList = document.getElementById('leaderboard-list');

  let lastRun = null;

  const renderLeaderboard = (scores) => {
    if (!lbList) return;
    if (!scores || !scores.length) {
      lbList.innerHTML = `<li class="lb-empty">${i18n.emptyLeaderboard || '---'}</li>`;
      return;
    }
    lbList.innerHTML = '';
    scores.slice(0, 10).forEach((s, idx) => {
      const li = document.createElement('li');
      const rank = document.createElement('span');
      rank.className = 'lb-rank';
      rank.textContent = `#${idx + 1}`;
      const name = document.createElement('span');
      name.className = 'lb-name';
      name.textContent = s.player_name;
      const meta = document.createElement('span');
      meta.className = 'lb-meta';
      meta.textContent = `W${s.wave_reached || 1}`;
      const sc = document.createElement('strong');
      sc.className = 'lb-score';
      sc.textContent = String(s.score);
      li.append(rank, name, meta, sc);
      lbList.appendChild(li);
    });
  };

  const refreshLeaderboard = async () => {
    try {
      const res = await fetch('/api/scores?limit=10');
      if (res.ok) {
        const data = await res.json();
        renderLeaderboard(data.scores);
      }
    } catch {
      // Keep SSR leaderboard on failure
    }
  };

  document.getElementById('btn-refresh-lb')?.addEventListener('click', refreshLeaderboard);

  const game = new PacketHeroGame({
    canvas,
    i18n,
    onHudUpdate: ({ score, wave, lives, combo }) => {
      if (hudScore) hudScore.textContent = String(score);
      if (hudWave) hudWave.textContent = String(wave);
      if (hudCombo) hudCombo.textContent = `x${combo}`;
      if (hudLives) hudLives.textContent = '♥'.repeat(Math.max(0, lives)) || '0';
    },
    onGameOver: (runData) => {
      lastRun = runData;
      if (finalScoreVal) finalScoreVal.textContent = String(runData.score);
      if (formMsg) formMsg.textContent = '';
      idleCard?.classList.add('hidden');
      gameOverCard?.classList.remove('hidden');
      overlay?.classList.remove('hidden');
    }
  });

  const startPlay = () => {
    overlay?.classList.add('hidden');
    idleCard?.classList.add('hidden');
    gameOverCard?.classList.add('hidden');
    game.start();
  };

  document.getElementById('btn-start-game')?.addEventListener('click', startPlay);
  document.getElementById('btn-play-again')?.addEventListener('click', startPlay);

  // Touch Left / Right Hold Buttons
  const bindTouchPad = (id, dir) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      game.setTouchDirection(dir, true);
    });
    const release = () => game.setTouchDirection(dir, false);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointerleave', release);
    el.addEventListener('pointercancel', release);
  };
  bindTouchPad('touch-left', 'left');
  bindTouchPad('touch-right', 'right');

  anonCheck?.addEventListener('change', () => {
    if (nameInput) nameInput.disabled = anonCheck.checked;
  });

  scoreForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!lastRun) return;
    if (!lastRun.gameToken) {
      if (formMsg) formMsg.textContent = i18n.submitError || 'Error';
      return;
    }
    if (formMsg) formMsg.textContent = i18n.submitting || '...';
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameToken: lastRun.gameToken,
          score: lastRun.score,
          wave: lastRun.wave,
          threatsBlocked: lastRun.threatsBlocked,
          maxCombo: lastRun.maxCombo,
          playerName: nameInput?.value || '',
          isAnonymous: Boolean(anonCheck?.checked),
          lang
        })
      });
      if (!res.ok) {
        if (formMsg) formMsg.textContent = i18n.submitError || 'Error';
        return;
      }
      const data = await res.json();
      renderLeaderboard(data.scores);
      if (formMsg) formMsg.textContent = i18n.submitSuccess || 'Saved!';
      lastRun = null;
    } catch {
      if (formMsg) formMsg.textContent = i18n.submitError || 'Error';
    }
  });
}

init();
