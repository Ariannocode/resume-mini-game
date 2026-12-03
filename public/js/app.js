import { BugNinjaGame } from './games/bug-ninja.js';

const VIEWS = ['home', 'about', 'projects', 'game', 'connect'];

async function init() {
  const lang = document.body.dataset.lang === 'en' ? 'en' : 'fa';

  let i18n = {};
  try {
    const res = await fetch(`/i18n/${lang}.json`);
    if (res.ok) i18n = await res.json();
  } catch {
    i18n = {};
  }

  const defaultTitles =
    lang === 'fa'
      ? {
          home: '',
          about: 'درباره من',
          projects: 'پروژه‌ها',
          game: 'باگ نینجا',
          connect: 'ارتباط'
        }
      : {
          home: '',
          about: 'ABOUT ME',
          projects: 'PROJECTS',
          game: 'BUG NINJA',
          connect: "LET'S CONNECT"
        };

  const getViewTitle = (view) => {
    const key = `title${view.charAt(0).toUpperCase()}${view.slice(1)}`;
    return i18n[key] ?? defaultTitles[view] ?? '';
  };

  // 1. 6-Screen View Switching
  const viewEls = {};
  for (const name of VIEWS) {
    const el = document.getElementById(`view-${name}`);
    if (el) viewEls[name] = el;
  }

  const topBar = document.getElementById('top-bar') || document.querySelector('.top-bar');
  const btnBack = document.getElementById('btn-back');
  const topTitle = document.getElementById('top-title');
  let game = null;

  const showView = (name, { syncHash = true } = {}) => {
    const target = viewEls[name] ? name : 'home';
    if (!viewEls[target]) return;

    if (target !== 'game' && game?.state === 'playing') {
      game.pause();
    }

    for (const v of VIEWS) {
      viewEls[v]?.classList.toggle('active', v === target);
    }

    const isHome = target === 'home';
    topBar?.classList.toggle('is-home', isHome);
    if (topTitle) topTitle.textContent = isHome ? '' : getViewTitle(target);

    if (syncHash) {
      const nextUrl = isHome
        ? `${window.location.pathname}${window.location.search}`
        : `${window.location.pathname}${window.location.search}#${target}`;
      history.replaceState(null, '', nextUrl);
    }
    window.scrollTo(0, 0);
  };

  if (viewEls.home) {
    document.body.classList.add('js-views-ready');

    for (const trigger of document.querySelectorAll('[data-view]')) {
      trigger.addEventListener('click', (e) => {
        const target = trigger.dataset.view;
        if (target && viewEls[target]) {
          e.preventDefault();
          showView(target);
        }
      });
    }

    btnBack?.addEventListener('click', (e) => {
      e.preventDefault();
      showView('home');
    });

    const initialHash = window.location.hash.replace('#', '');
    showView(viewEls[initialHash] ? initialHash : 'home', { syncHash: false });

    window.addEventListener('hashchange', () => {
      const next = window.location.hash.replace('#', '');
      showView(viewEls[next] ? next : 'home', { syncHash: false });
    });
  }

  // 2. Print / Save PDF Resume
  document.getElementById('print-cv-btn')?.addEventListener('click', () => window.print());

  // 3. Non-blocking Visit Tracking
  try {
    const payload = JSON.stringify({ path: window.location.pathname, lang });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/visits', new Blob([payload], { type: 'application/json' }));
    } else {
      fetch('/api/visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true
      }).catch(() => {});
    }
  } catch {
    // Ignore telemetry errors
  }

  // 4. Boot Bug Ninja Game
  const canvas = document.getElementById('bug-ninja-canvas');
  if (!canvas) return;

  const playPane = document.getElementById('game-play-pane');
  const overPane = document.getElementById('game-over-pane');
  const startOverlay = document.getElementById('game-start-overlay');
  const hudScore = document.getElementById('hud-score');
  const hudLives = document.getElementById('hud-lives');
  const finalScoreVal = document.getElementById('final-score-val');
  const scoreForm = document.getElementById('score-form');
  const nameInput = document.getElementById('player-name-input');
  const formMsg = document.getElementById('score-form-msg');
  const lbList = document.getElementById('leaderboard-list');

  const getDeviceId = () => {
    try {
      let did = localStorage.getItem('bh_device_id');
      if (!did || !/^[A-Za-z0-9_-]{8,64}$/.test(did)) {
        did = crypto?.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
        localStorage.setItem('bh_device_id', did);
      }
      return did;
    } catch {
      return '';
    }
  };

  try {
    const savedName = localStorage.getItem('bh_player_name');
    if (savedName && nameInput && !nameInput.value) {
      nameInput.value = savedName;
    }
  } catch {
    // Ignore storage errors
  }

  const scoreHasPrefix = Boolean(hudScore?.textContent?.includes(':'));
  const scorePrefix = i18n.scorePrefix || (lang === 'fa' ? 'امتیاز: ' : 'SCORE: ');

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
      rank.textContent = String(idx + 1).padStart(2, '0');
      const name = document.createElement('span');
      name.className = 'lb-name';
      name.textContent = s.player_name;
      const sc = document.createElement('strong');
      sc.className = 'lb-score';
      sc.textContent = String(s.score);
      li.append(rank, name, sc);
      lbList.appendChild(li);
    });
  };

  game = new BugNinjaGame({
    canvas,
    i18n,
    onHudUpdate: ({ score, lives }) => {
      if (hudScore) {
        hudScore.textContent = scoreHasPrefix ? `${scorePrefix}${score}` : String(score);
      }
      if (hudLives) {
        hudLives.textContent = '♥'.repeat(Math.max(0, lives)) || '0';
      }
    },
    onGameOver: (runData) => {
      lastRun = runData;
      if (finalScoreVal) finalScoreVal.textContent = String(runData.score);
      if (formMsg) formMsg.textContent = '';
      playPane?.classList.add('hidden');
      overPane?.classList.remove('hidden');
    }
  });

  const startPlay = () => {
    overPane?.classList.add('hidden');
    playPane?.classList.remove('hidden');
    startOverlay?.classList.add('hidden');
    game.start();
  };

  document.querySelectorAll('.helper-sprite[data-sprite]').forEach((el) => {
    const key = el.getAttribute('data-sprite');
    const sprite = game.sprites?.[key];
    const ctx = el.getContext?.('2d');
    if (!sprite || !ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, el.width, el.height);
    const scale = Math.min(el.width / sprite.width, el.height / sprite.height);
    const dw = Math.round(sprite.width * scale);
    const dh = Math.round(sprite.height * scale);
    const dx = Math.floor((el.width - dw) / 2);
    const dy = Math.floor((el.height - dh) / 2);
    ctx.drawImage(sprite, dx, dy, dw, dh);
  });

  document.getElementById('btn-start-game')?.addEventListener('click', startPlay);
  document.getElementById('btn-play-again')?.addEventListener('click', startPlay);

  scoreForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!lastRun) return;
    if (!lastRun.gameToken) {
      if (formMsg) formMsg.textContent = i18n.submitError || 'Error';
      return;
    }
    const playerName = (nameInput?.value || '').trim();
    if (!playerName) {
      if (formMsg) formMsg.textContent = i18n.nameRequired || i18n.submitError || 'Name required';
      nameInput?.focus();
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
          bugsSliced: lastRun.bugsSliced,
          maxCombo: lastRun.maxCombo,
          playerName,
          deviceId: getDeviceId(),
          lang
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.code === 'DEVICE_NAME_LOCKED' && data.lockedName) {
          const tpl = i18n.deviceLocked || 'Device locked to "{name}"';
          if (formMsg) formMsg.textContent = tpl.replace('{name}', data.lockedName);
          try {
            localStorage.setItem('bh_player_name', data.lockedName);
          } catch {}
        } else {
          if (formMsg) formMsg.textContent = i18n.submitError || 'Error';
        }
        return;
      }
      try {
        localStorage.setItem('bh_player_name', data.playerName || playerName);
      } catch {}
      renderLeaderboard(data.scores);
      if (formMsg) {
        if (data.keptBest) {
          const tpl = i18n.keptBestScore || 'Best score ({best}) kept.';
          formMsg.textContent = tpl.replace('{best}', String(data.bestScore ?? ''));
        } else {
          formMsg.textContent = i18n.submitSuccess || 'Saved!';
        }
      }
      lastRun = null;
    } catch {
      if (formMsg) formMsg.textContent = i18n.submitError || 'Error';
    }
  });
}

init();
