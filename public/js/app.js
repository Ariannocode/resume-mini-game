import { BugNinjaGame, HomeBugTeaser } from './games/bug-ninja.js';

const VIEWS = ['home', 'about', 'projects', 'game', 'connect'];

const ICON_SOUND_ON =
  '<rect x="1" y="5" width="3" height="4" fill="currentColor"/>' +
  '<rect x="4" y="3" width="2" height="8" fill="currentColor"/>' +
  '<rect x="6" y="2" width="2" height="10" fill="currentColor"/>' +
  '<rect x="9" y="5" width="2" height="4" fill="currentColor"/>' +
  '<rect x="12" y="3" width="2" height="8" fill="currentColor"/>';

const ICON_SOUND_OFF =
  '<rect x="1" y="5" width="3" height="4" fill="currentColor"/>' +
  '<rect x="4" y="3" width="2" height="8" fill="currentColor"/>' +
  '<rect x="6" y="2" width="2" height="10" fill="currentColor"/>' +
  '<rect x="9" y="4" width="2" height="2" fill="currentColor"/>' +
  '<rect x="12" y="4" width="2" height="2" fill="currentColor"/>' +
  '<rect x="10" y="6" width="3" height="2" fill="currentColor"/>' +
  '<rect x="9" y="8" width="2" height="2" fill="currentColor"/>' +
  '<rect x="12" y="8" width="2" height="2" fill="currentColor"/>';

const ICON_PAUSE =
  '<rect x="3" y="2" width="3" height="10" fill="currentColor"/>' +
  '<rect x="8" y="2" width="3" height="10" fill="currentColor"/>';

const ICON_PLAY =
  '<rect x="3" y="2" width="2" height="10" fill="currentColor"/>' +
  '<rect x="5" y="3" width="2" height="8" fill="currentColor"/>' +
  '<rect x="7" y="4" width="2" height="6" fill="currentColor"/>' +
  '<rect x="9" y="5" width="2" height="4" fill="currentColor"/>' +
  '<rect x="11" y="6" width="1" height="2" fill="currentColor"/>';

async function init() {
  const lang = document.body.dataset.lang === 'en' ? 'en' : 'fa';
  const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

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
  const startOverlay = document.getElementById('game-start-overlay');
  const btnStartGame = document.getElementById('btn-start-game');
  let game = null;
  let homeTeaser = null;
  let routeToView = null;

  const showView = (name, { syncHash = true, focusGame = false } = {}) => {
    const target = viewEls[name] ? name : 'home';
    if (!viewEls[target]) return;

    if (target !== 'game' && game?.state === 'playing') {
      game.pause();
    }

    for (const v of VIEWS) {
      viewEls[v]?.classList.toggle('active', v === target);
    }

    const isHome = target === 'home';
    if (isHome) homeTeaser?.start();
    else homeTeaser?.stop();

    topBar?.classList.toggle('is-home', isHome);
    if (topTitle) topTitle.textContent = isHome ? '' : getViewTitle(target);

    if (syncHash) {
      const nextUrl = isHome
        ? `${window.location.pathname}${window.location.search}`
        : `${window.location.pathname}${window.location.search}#${target}`;
      history.replaceState(null, '', nextUrl);
    }
    window.scrollTo(0, 0);

    if (focusGame && target === 'game' && btnStartGame && !startOverlay?.classList.contains('hidden')) {
      btnStartGame.focus({ preventScroll: true });
    }
  };
  routeToView = showView;

  if (viewEls.home) {
    document.body.classList.add('js-views-ready');

    for (const trigger of document.querySelectorAll('[data-view]')) {
      trigger.addEventListener('click', (e) => {
        const target = trigger.dataset.view;
        if (!target || !viewEls[target]) return;
        e.preventDefault();
        showView(target, { focusGame: target === 'game' });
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
  const hudScore = document.getElementById('hud-score');
  const hudLives = document.getElementById('hud-lives');
  const btnMuteSfx = document.getElementById('btn-mute-sfx');
  const btnPauseGame = document.getElementById('btn-pause-game');
  const finalScoreVal = document.getElementById('final-score-val');
  const scoreForm = document.getElementById('score-form');
  const nameInput = document.getElementById('player-name-input');
  const formMsg = document.getElementById('score-form-msg');
  const lbList = document.getElementById('leaderboard-list');
  const rankBanner = document.getElementById('player-rank-banner');
  const btnToggleAfter = document.getElementById('btn-toggle-after-top');
  const afterCountEl = document.getElementById('after-top-count');
  const afterWrap = document.getElementById('leaderboard-after-wrap');
  const afterList = document.getElementById('leaderboard-after-list');
  const btnLoadMore = document.getElementById('btn-load-more-scores');
  const btnShareScore = document.getElementById('btn-share-score');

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

  let currentPlayerName = '';
  try {
    const savedName = localStorage.getItem('bh_player_name');
    if (savedName) {
      currentPlayerName = savedName;
      if (nameInput && !nameInput.value) {
        nameInput.value = savedName;
      }
    }
  } catch {
    // Ignore storage errors
  }

  const scoreHasPrefix = Boolean(hudScore?.textContent?.includes(':'));
  const scorePrefix = i18n.scorePrefix || (lang === 'fa' ? 'امتیاز: ' : 'SCORE: ');

  let lastRun = null;
  let topTenScores = [];
  let afterTopScores = [];
  let totalPlayersCount = 0;
  let afterHasMore = false;
  let afterLoaded = false;
  let currentPlayerRank = null;
  let lastShareData = null;
  let shareResetTimer = null;

  const isRowForPlayer = (entry, rankNum, targetRank) => {
    if (targetRank) return rankNum === targetRank;
    return Boolean(currentPlayerName && entry.player_name && entry.player_name.toLowerCase() === currentPlayerName.toLowerCase());
  };

  const createScoreRow = (s, rankNum, targetRank = null) => {
    const li = document.createElement('li');
    if (rankNum === 1) li.classList.add('lb-top-1');
    else if (rankNum === 2) li.classList.add('lb-top-2');
    else if (rankNum === 3) li.classList.add('lb-top-3');

    const isMe = isRowForPlayer(s, rankNum, targetRank);
    if (isMe) li.classList.add('is-me');

    const rank = document.createElement('span');
    rank.className = 'lb-rank';
    rank.textContent = String(rankNum).padStart(2, '0');

    const name = document.createElement('span');
    name.className = 'lb-name';
    name.textContent = s.player_name;

    const children = [rank, name];

    const waveNum = Number(s.wave_reached || 0);
    if (waveNum > 0) {
      const meta = document.createElement('span');
      meta.className = 'lb-meta';
      meta.textContent = (i18n.waveShort || 'W{wave}').replace('{wave}', String(waveNum));
      children.push(meta);
    }

    if (isMe) {
      const youTag = document.createElement('span');
      youTag.className = 'lb-you-tag';
      youTag.textContent = i18n.youTag || (lang === 'fa' ? 'شما' : 'YOU');
      children.push(youTag);
    }

    const sc = document.createElement('strong');
    sc.className = 'lb-score';
    sc.textContent = String(Number(s.score || 0));
    children.push(sc);

    li.append(...children);
    return li;
  };

  const highlightSsrTopRows = () => {
    if (!lbList || !currentPlayerName) return;
    const targetLower = currentPlayerName.toLowerCase();
    lbList.querySelectorAll('li').forEach((li) => {
      const nameText = li.querySelector('.lb-name')?.textContent?.trim()?.toLowerCase();
      li.classList.toggle('is-me', Boolean(nameText && nameText === targetLower));
    });
  };

  const renderLeaderboard = (scores, targetRank = null) => {
    if (!lbList) return;
    topTenScores = Array.isArray(scores) ? scores.slice(0, 10) : [];
    lbList.innerHTML = '';
    if (!topTenScores.length) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'lb-empty';
      emptyLi.textContent = i18n.emptyLeaderboard || '---';
      lbList.appendChild(emptyLi);
      return;
    }
    topTenScores.forEach((s, idx) => {
      lbList.appendChild(createScoreRow(s, idx + 1, targetRank));
    });
  };

  const renderAfterLeaderboard = (scores, { append = false, total = 0, hasMore = false, targetRank = null } = {}) => {
    const incoming = Array.isArray(scores) ? scores : [];
    const prevLen = append ? afterTopScores.length : 0;
    afterTopScores = append ? afterTopScores.concat(incoming) : incoming.slice();
    if (Number.isFinite(Number(total)) && Number(total) > 0) {
      totalPlayersCount = Number(total);
    }
    afterHasMore = Boolean(hasMore);
    afterLoaded = true;

    if (afterList) {
      if (!append) {
        afterList.innerHTML = '';
      } else {
        afterList.querySelector('.lb-empty')?.remove();
      }

      if (!afterTopScores.length) {
        const emptyLi = document.createElement('li');
        emptyLi.className = 'lb-empty';
        emptyLi.textContent = i18n.noAfterTopYet || '---';
        afterList.appendChild(emptyLi);
      } else {
        incoming.forEach((s, idx) => {
          afterList.appendChild(createScoreRow(s, 11 + prevLen + idx, targetRank));
        });
      }
    }

    if (afterCountEl) {
      const extraCount = totalPlayersCount > 10 ? totalPlayersCount - 10 : afterTopScores.length;
      afterCountEl.textContent = extraCount > 0 ? ` (${extraCount}${afterHasMore && totalPlayersCount <= 10 ? '+' : ''})` : '';
    }

    btnLoadMore?.classList.toggle('hidden', !afterHasMore);
  };

  const setAfterExpanded = (expanded) => {
    afterWrap?.classList.toggle('hidden', !expanded);
    btnToggleAfter?.setAttribute('aria-expanded', String(Boolean(expanded)));
  };

  const fetchScoresPage = async (offset, limit) => {
    try {
      const res = await fetch(`/api/scores?offset=${encodeURIComponent(offset)}&limit=${encodeURIComponent(limit)}`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  };

  const loadAfterTopInitial = async (targetRank = currentPlayerRank) => {
    const data = await fetchScoresPage(10, 15);
    if (!data) return;
    renderAfterLeaderboard(data.scores, {
      append: false,
      total: data.total,
      hasMore: data.hasMore,
      targetRank
    });
  };

  const loadMoreAfterTop = async (targetRank = currentPlayerRank) => {
    if (!afterHasMore) return false;
    if (btnLoadMore) {
      btnLoadMore.disabled = true;
      btnLoadMore.textContent = i18n.loadingScores || '...';
    }
    const data = await fetchScoresPage(10 + afterTopScores.length, 20);
    if (btnLoadMore) {
      btnLoadMore.disabled = false;
      btnLoadMore.textContent = i18n.loadMoreBtn || 'LOAD MORE';
    }
    if (!data) return false;
    renderAfterLeaderboard(data.scores, {
      append: true,
      total: data.total,
      hasMore: data.hasMore,
      targetRank
    });
    return true;
  };

  const ensureRankVisibleAndScroll = async (targetRank) => {
    if (!afterList || !targetRank || targetRank <= 10) return;
    setAfterExpanded(true);
    let guard = 0;
    while (afterHasMore && 10 + afterTopScores.length < targetRank && guard < 15) {
      guard += 1;
      const ok = await loadMoreAfterTop(targetRank);
      if (!ok) break;
    }
    const myRow = afterList.querySelector('li.is-me');
    if (myRow) {
      requestAnimationFrame(() => {
        myRow.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      });
    }
  };

  const renderRankBanner = ({ rank, total, bestScore }) => {
    if (!rankBanner) return;
    rankBanner.classList.remove('is-champ', 'is-top3', 'is-top10', 'is-challenger');
    if (!rank || !total) {
      rankBanner.classList.add('hidden');
      rankBanner.textContent = '';
      return;
    }

    let text = '';
    if (rank === 1) {
      rankBanner.classList.add('is-champ');
      text = (i18n.rankBannerFirst || '#1 CHAMPION TIER // {total} PLAYERS').replace('{total}', String(total));
    } else if (rank <= 3) {
      rankBanner.classList.add('is-top3');
      text = (i18n.rankBannerTop3 || 'RANK #{rank} OF {total} // CHAMPION PODIUM')
        .replace('{rank}', String(rank))
        .replace('{total}', String(total));
    } else if (rank <= 10) {
      rankBanner.classList.add('is-top10');
      text = (i18n.rankBannerTop10 || 'RANK #{rank} OF {total} // ELITE TOP 10')
        .replace('{rank}', String(rank))
        .replace('{total}', String(total));
    } else {
      rankBanner.classList.add('is-challenger');
      text = (i18n.rankBannerChallenger || 'RANK #{rank} OF {total} // CHALLENGER')
        .replace('{rank}', String(rank))
        .replace('{total}', String(total));
      if (topTenScores.length >= 10) {
        const tenthScore = Number(topTenScores[9]?.score ?? 0);
        const gap = Math.max(0, tenthScore - Number(bestScore || 0));
        if (gap > 0) {
          const ptsPart = (i18n.ptsToTop10 || '{pts} PTS TO TOP 10').replace('{pts}', String(gap));
          text = `${text} — ${ptsPart}`;
        }
      }
    }

    rankBanner.textContent = text;
    rankBanner.classList.remove('hidden');
  };

  const copyShareMessage = async () => {
    if (!btnShareScore) return;
    const scoreVal = lastShareData?.score ?? Number(finalScoreVal?.textContent || 0);
    const rankVal = lastShareData?.rank;
    const tpl = rankVal
      ? i18n.shareChallengeTpl || 'Bug Ninja: {score} pts — Rank #{rank}! Beat my score!'
      : i18n.shareChallengeNoRankTpl || 'Bug Ninja: {score} pts! Beat my score!';
    const body = tpl.replace('{score}', String(scoreVal)).replace('{rank}', String(rankVal || ''));
    const shareUrl = `${window.location.origin}/${lang}/#game`;
    const shareText = `${body}\n${shareUrl}`;
    const isMobileDevice =
      Boolean(window.matchMedia?.('(pointer: coarse)')?.matches) ||
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');

    if (typeof navigator.share === 'function' && isMobileDevice) {
      try {
        await navigator.share({
          title: i18n.shareTitle || (lang === 'fa' ? 'باگ نینجا' : 'Bug Ninja'),
          text: body,
          url: shareUrl
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareText);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = shareText;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        ta.remove();
      } catch {
        copied = false;
      }
    }

    if (copied) {
      if (shareResetTimer) clearTimeout(shareResetTimer);
      btnShareScore.textContent = i18n.copiedMsg || 'COPIED!';
      btnShareScore.classList.add('is-copied');
      shareResetTimer = setTimeout(() => {
        btnShareScore.textContent = i18n.shareScoreBtn || (lang === 'fa' ? 'کپی چالش امتیاز' : 'SHARE CHALLENGE');
        btnShareScore.classList.remove('is-copied');
      }, 1600);
    }
  };

  let isMuted = false;
  try {
    isMuted = localStorage.getItem('bh_sfx_muted') === '1';
  } catch {
    isMuted = false;
  }

  const syncMuteBtn = () => {
    if (!btnMuteSfx) return;
    btnMuteSfx.setAttribute('aria-pressed', String(isMuted));
    const label = isMuted
      ? i18n.unmuteLabel || (lang === 'fa' ? 'وصل صدای بازی' : 'Unmute game audio')
      : i18n.muteLabel || (lang === 'fa' ? 'قطع صدای بازی' : 'Mute game audio');
    btnMuteSfx.setAttribute('aria-label', label);
    btnMuteSfx.setAttribute('title', label);
    const svg = btnMuteSfx.querySelector('svg');
    if (svg) svg.innerHTML = isMuted ? ICON_SOUND_OFF : ICON_SOUND_ON;
  };

  const syncPauseBtn = (state) => {
    if (!btnPauseGame) return;
    const active = state === 'playing' || state === 'paused';
    const isPaused = state === 'paused';
    btnPauseGame.disabled = !active;
    btnPauseGame.setAttribute('aria-pressed', String(isPaused));
    const label = isPaused
      ? i18n.resumeLabel || (lang === 'fa' ? 'ادامه بازی' : 'Resume game')
      : i18n.pauseLabel || (lang === 'fa' ? 'توقف بازی' : 'Pause game');
    btnPauseGame.setAttribute('aria-label', label);
    btnPauseGame.setAttribute('title', label);
    const svg = btnPauseGame.querySelector('svg');
    if (svg) svg.innerHTML = isPaused ? ICON_PLAY : ICON_PAUSE;
  };

  game = new BugNinjaGame({
    canvas,
    i18n,
    muted: isMuted,
    onStateChange: syncPauseBtn,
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
      currentPlayerRank = null;
      lastShareData = { score: runData.score, rank: null };
      if (finalScoreVal) finalScoreVal.textContent = String(runData.score);
      if (formMsg) formMsg.textContent = '';
      rankBanner?.classList.add('hidden');
      setAfterExpanded(false);
      if (btnShareScore) {
        btnShareScore.textContent = i18n.shareScoreBtn || (lang === 'fa' ? 'کپی چالش امتیاز' : 'SHARE CHALLENGE');
        btnShareScore.classList.remove('hidden', 'is-copied');
      }
      playPane?.classList.add('hidden');
      overPane?.classList.remove('hidden');
      highlightSsrTopRows();
      if (!afterLoaded) {
        loadAfterTopInitial(null);
      }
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

  const homeBugCanvas = document.getElementById('home-bug-canvas');
  if (homeBugCanvas) {
    homeTeaser = new HomeBugTeaser({
      canvas: homeBugCanvas,
      sprites: game.sprites,
      i18n,
      muted: isMuted,
      onBugHit: () => {
        routeToView?.('game', { focusGame: true });
      }
    });
    if (viewEls.home?.classList.contains('active')) {
      homeTeaser.start();
    }
  }

  syncMuteBtn();
  syncPauseBtn(game.state);

  btnMuteSfx?.addEventListener('click', () => {
    isMuted = !isMuted;
    game.setMuted(isMuted);
    homeTeaser?.setMuted(isMuted);
    try {
      localStorage.setItem('bh_sfx_muted', isMuted ? '1' : '0');
    } catch {}
    syncMuteBtn();
  });

  btnPauseGame?.addEventListener('click', () => {
    game.togglePause();
  });

  btnStartGame?.addEventListener('click', startPlay);
  document.getElementById('btn-play-again')?.addEventListener('click', startPlay);
  btnShareScore?.addEventListener('click', copyShareMessage);

  btnToggleAfter?.addEventListener('click', async () => {
    if (!afterWrap) return;
    const expand = afterWrap.classList.contains('hidden');
    setAfterExpanded(expand);
    if (expand && !afterLoaded) {
      await loadAfterTopInitial(currentPlayerRank);
    }
  });

  btnLoadMore?.addEventListener('click', () => {
    loadMoreAfterTop(currentPlayerRank);
  });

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
          currentPlayerName = data.lockedName;
          try {
            localStorage.setItem('bh_player_name', data.lockedName);
          } catch {}
        } else {
          if (formMsg) formMsg.textContent = i18n.submitError || 'Error';
        }
        return;
      }

      currentPlayerName = data.playerName || playerName;
      try {
        localStorage.setItem('bh_player_name', currentPlayerName);
      } catch {}

      currentPlayerRank = Number(data.playerRank) || null;
      const totalPlayers = Number(data.totalPlayers || data.scores?.length || 0);
      const bestScore = Number(data.bestScore ?? lastRun.score);
      lastShareData = { score: bestScore, rank: currentPlayerRank };

      renderLeaderboard(data.scores, currentPlayerRank);

      if (Array.isArray(data.afterTopTen)) {
        renderAfterLeaderboard(data.afterTopTen, {
          append: false,
          total: totalPlayers,
          hasMore: Boolean(data.hasMore),
          targetRank: currentPlayerRank
        });
      } else {
        await loadAfterTopInitial(currentPlayerRank);
      }

      renderRankBanner({
        rank: currentPlayerRank,
        total: totalPlayers,
        bestScore
      });

      if (currentPlayerRank && currentPlayerRank > 10) {
        await ensureRankVisibleAndScroll(currentPlayerRank);
      }

      btnShareScore?.classList.remove('hidden');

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
