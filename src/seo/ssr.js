import { SITE_CONFIG } from '../../site.config.js';
import { escapeHtml, sanitizeUrl } from '../config/security.js';

const UI_TEXT = {
  fa: {
    navResume: 'رزومه',
    navProjects: 'پروژه‌ها',
    navGame: 'بازی Packet Hero',
    navConnect: 'ارتباط',
    langSwitch: 'EN',
    langSwitchLabel: 'Switch to English',
    cmdHint: 'Ctrl+K',
    statusOk: '200 OK',
    nowLabel: 'در حال حاضر',
    playCta: 'شروع بازی Packet Hero',
    printCta: 'خروجی PDF رزومه',
    forkCta: 'ساخت نسخه شخصی (Open Source)',
    resumeTitle: 'تجربه، تحصیلات و مهارت‌ها',
    expTitle: 'سوابق شغلی',
    eduTitle: 'تحصیلات',
    skillTitle: 'مهارت‌های فنی',
    projectsTitle: 'پروژه‌های فعال',
    viewProject: 'جزئیات پروژه',
    repoLink: 'سورس کد',
    liveLink: 'دموی زنده',
    backHome: 'بازگشت به صفحه اصلی',
    connectTitle: 'بیایید در ارتباط باشیم',
    connectNote: 'ارتباط مستقیم و سریع — بدون فرم و واسطه.',
    gameTitle: 'PACKET HERO // نگهبان سرور',
    gameSubtitle: 'ترافیک مخرب (SQLi، DDoS، Zero-Day) را بزنید و پکیج‌های سالم (PR Merged، 200 OK، ☕) را عبور دهید!',
    scoreLabel: 'امتیاز',
    waveLabel: 'موج',
    livesLabel: 'جان سرور',
    comboLabel: 'کمبو',
    startBtn: 'شروع دفاع از سرور',
    playAgainBtn: 'بازی مجدد',
    gameOverTitle: 'سرور از دست رفت!',
    finalScoreLabel: 'امتیاز نهایی',
    namePlaceholder: 'نام شما (اختیاری)',
    anonLabel: 'ثبت به‌صورت ناشناس (Anonymous)',
    submitScoreBtn: 'ثبت امتیاز در جدول',
    skipScoreBtn: 'مشاهده جدول بدون ثبت',
    leaderboardTitle: 'برترین نگهبانان سرور',
    controlsHint: 'حرکت: کشیدن انگشت روی صفحه بازی، دکمه‌های چپ/راست یا کلیدهای جهت‌دار',
    themeLabel: 'تم',
    cmdTitle: 'پالت دستورات سریع',
    cmdPlaceholder: 'جستجوی بخش یا دستور...',
    notFoundTitle: 'پروژه پیدا نشد (404)',
    notFoundBody: 'پروژه مورد نظر در حال حاضر موجود نیست.'
  },
  en: {
    navResume: 'Resume',
    navProjects: 'Projects',
    navGame: 'Packet Hero',
    navConnect: 'Connect',
    langSwitch: 'فا',
    langSwitchLabel: 'تغییر به فارسی',
    cmdHint: 'Ctrl+K',
    statusOk: '200 OK',
    nowLabel: 'NOW',
    playCta: 'Play Packet Hero',
    printCta: 'Print / Save PDF',
    forkCta: 'Fork Open-Source Kit',
    resumeTitle: 'Experience, Education & Skills',
    expTitle: 'Experience',
    eduTitle: 'Education',
    skillTitle: 'Technical Stack',
    projectsTitle: 'Active Projects',
    viewProject: 'Project Details',
    repoLink: 'Source Code',
    liveLink: 'Live Demo',
    backHome: 'Back to Portfolio',
    connectTitle: "Let's Connect",
    connectNote: 'Direct channels only — no forms, no friction.',
    gameTitle: 'PACKET HERO // SERVER GUARD',
    gameSubtitle: 'Blast malicious traffic (SQLi, DDoS, Zero-Day) and let healthy packets (PR Merged, 200 OK, ☕) pass safely!',
    scoreLabel: 'SCORE',
    waveLabel: 'WAVE',
    livesLabel: 'UPTIME',
    comboLabel: 'COMBO',
    startBtn: 'DEFEND SERVER',
    playAgainBtn: 'PLAY AGAIN',
    gameOverTitle: 'SERVER OVERLOADED!',
    finalScoreLabel: 'FINAL SCORE',
    namePlaceholder: 'Player name (optional)',
    anonLabel: 'Submit as Anonymous',
    submitScoreBtn: 'Save Score',
    skipScoreBtn: 'View Leaderboard',
    leaderboardTitle: 'Top Server Guards',
    controlsHint: 'Controls: Drag finger on screen, tap Left/Right buttons, or use Arrow keys',
    themeLabel: 'Theme',
    cmdTitle: 'Quick Command Palette',
    cmdPlaceholder: 'Jump to section or action...',
    notFoundTitle: 'Project Not Found (404)',
    notFoundBody: 'The requested project could not be located.'
  }
};

function pickField(row, base, lang) {
  return lang === 'fa' ? row[`${base}_fa`] || row[`${base}_en`] || '' : row[`${base}_en`] || row[`${base}_fa`] || '';
}

function renderPixelBrandSvg() {
  return `<svg class="pixel-emblem" width="28" height="28" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="4" y="1" width="8" height="2" fill="var(--accent-cyan)"/>
    <rect x="2" y="3" width="12" height="4" fill="var(--bg-inset)"/>
    <rect x="1" y="7" width="14" height="6" fill="var(--border-pixel)"/>
    <rect x="3" y="9" width="2" height="2" fill="var(--accent-emerald)"/>
    <rect x="7" y="9" width="2" height="2" fill="var(--accent-cyan)"/>
    <rect x="11" y="9" width="2" height="2" fill="var(--accent-amber)"/>
    <rect x="0" y="13" width="16" height="2" fill="var(--border-hi)"/>
  </svg>`;
}

function renderLinkIcon(iconKey) {
  const map = {
    github: `<svg width="20" height="20" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="2" width="8" height="10" fill="currentColor"/><rect x="2" y="4" width="2" height="6" fill="currentColor"/><rect x="12" y="4" width="2" height="6" fill="currentColor"/><rect x="5" y="5" width="2" height="2" fill="var(--bg-void)"/><rect x="9" y="5" width="2" height="2" fill="var(--bg-void)"/><rect x="5" y="12" width="2" height="2" fill="currentColor"/><rect x="9" y="12" width="2" height="2" fill="currentColor"/></svg>`,
    telegram: `<svg width="20" height="20" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><polygon points="1,8 14,2 11,14 7,10 11,5 5,9" fill="currentColor"/></svg>`,
    instagram: `<svg width="20" height="20" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="2" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"/><rect x="6" y="6" width="4" height="4" fill="currentColor"/><rect x="11" y="4" width="1" height="1" fill="currentColor"/></svg>`,
    email: `<svg width="20" height="20" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="3" width="14" height="10" fill="none" stroke="currentColor" stroke-width="2"/><rect x="3" y="5" width="2" height="2" fill="currentColor"/><rect x="5" y="7" width="6" height="2" fill="currentColor"/><rect x="11" y="5" width="2" height="2" fill="currentColor"/></svg>`
  };
  return map[iconKey] || map.github;
}

export function renderPortfolioHtml({ origin, lang, data, topScores = [], projectSlug = null }) {
  const safeLang = lang === 'en' ? 'en' : 'fa';
  const otherLang = safeLang === 'fa' ? 'en' : 'fa';
  const dir = safeLang === 'fa' ? 'rtl' : 'ltr';
  const t = UI_TEXT[safeLang];
  const { profile, resume, projects, links } = data;

  const ownerName = pickField(profile, 'display_name', safeLang);
  const headline = pickField(profile, 'headline', safeLang);
  const bio = pickField(profile, 'bio', safeLang);
  const nowStatus = pickField(profile, 'now_status', safeLang);
  const keywords = pickField(profile, 'seo_keywords', safeLang);
  const activeTheme = SITE_CONFIG.themes.includes(profile.active_theme)
    ? profile.active_theme
    : SITE_CONFIG.defaultTheme;

  const selectedProject = projectSlug ? projects.find((p) => p.slug === projectSlug) : null;
  const isProjectNotFound = Boolean(projectSlug && !selectedProject);

  const canonicalPath = projectSlug ? `/${safeLang}/projects/${encodeURIComponent(projectSlug)}` : `/${safeLang}/`;
  const faAltPath = projectSlug ? `/fa/projects/${encodeURIComponent(projectSlug)}` : `/fa/`;
  const enAltPath = projectSlug ? `/en/projects/${encodeURIComponent(projectSlug)}` : `/en/`;

  const canonicalUrl = `${origin}${canonicalPath}`;
  const faAltUrl = `${origin}${faAltPath}`;
  const enAltUrl = `${origin}${enAltPath}`;
  const switchHref = safeLang === 'fa' ? enAltPath : faAltPath;
  const ogImageUrl = `${origin}/og-card.svg?lang=${safeLang}`;

  const pageTitle = selectedProject
    ? `${pickField(selectedProject, 'title', safeLang)} | ${ownerName}`
    : isProjectNotFound
      ? `${t.notFoundTitle} | ${ownerName}`
      : `${ownerName} — ${headline}`;

  const pageDesc = selectedProject ? pickField(selectedProject, 'summary', safeLang) : bio;

  const sameAs = links
    .map((l) => sanitizeUrl(l.url, false))
    .filter((u) => u && !u.startsWith('mailto:'));

  const jsonLd = selectedProject
    ? {
        '@context': 'https://schema.org',
        '@type': 'SoftwareSourceCode',
        name: pickField(selectedProject, 'title', safeLang),
        description: pickField(selectedProject, 'description', safeLang),
        url: canonicalUrl,
        codeRepository: sanitizeUrl(selectedProject.repo_url) || undefined,
        programmingLanguage: selectedProject.tech_stack_list || [],
        author: {
          '@type': 'Person',
          name: ownerName,
          url: `${origin}/${safeLang}/`
        }
      }
    : {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Person',
            name: ownerName,
            alternateName: safeLang === 'fa' ? profile.display_name_en : profile.display_name_fa,
            description: bio,
            jobTitle: headline,
            url: canonicalUrl,
            sameAs
          },
          {
            '@type': 'ProfilePage',
            name: pageTitle,
            url: canonicalUrl,
            inLanguage: safeLang,
            mainEntity: { '@type': 'Person', name: ownerName }
          },
          {
            '@type': 'WebSite',
            name: `${ownerName} Portfolio`,
            url: origin,
            inLanguage: ['fa', 'en']
          }
        ]
      };

  const experiences = resume.filter((r) => r.section_type === 'experience');
  const educations = resume.filter((r) => r.section_type === 'education');
  const skills = resume.filter((r) => r.section_type === 'skill');

  const initialLeaderboardHtml = topScores
    .slice(0, 10)
    .map(
      (s, idx) => `
      <li>
        <span class="lb-rank">#${idx + 1}</span>
        <span class="lb-name">${escapeHtml(s.player_name)}</span>
        <span class="lb-meta">W${Number(s.wave_reached || 1)}</span>
        <strong class="lb-score">${Number(s.score || 0)}</strong>
      </li>`
    )
    .join('');

  const mainContent = projectSlug
    ? renderProjectDetailMain({ selectedProject, isProjectNotFound, safeLang, t, origin })
    : `
      <section class="hero pixel-box" id="top">
        <div class="hero-status-bar">
          <span class="pixel-badge badge-live"><i class="led-dot" aria-hidden="true"></i>${escapeHtml(t.statusOk)}</span>
          ${
            nowStatus
              ? `<span class="now-ticker"><strong>${escapeHtml(t.nowLabel)}:</strong> ${escapeHtml(nowStatus)}</span>`
              : ''
          }
        </div>
        <div class="hero-grid">
          <div class="hero-copy">
            <h1 class="hero-name">${escapeHtml(ownerName)}</h1>
            <p class="hero-headline">${escapeHtml(headline)}</p>
            <p class="hero-bio">${escapeHtml(bio)}</p>
            <div class="hero-actions">
              <a class="pixel-btn btn-primary" href="#game">${escapeHtml(t.playCta)}</a>
              <button class="pixel-btn btn-secondary" type="button" id="print-cv-btn">${escapeHtml(t.printCta)}</button>
            </div>
          </div>
          <div class="hero-rack" aria-hidden="true">
            <div class="rack-unit">
              <span class="rack-label">EDGE_NODE</span>
              <span class="rack-val">CF-WORKERS</span>
            </div>
            <div class="rack-unit">
              <span class="rack-label">STORAGE</span>
              <span class="rack-val">D1 + KV</span>
            </div>
            <div class="rack-unit">
              <span class="rack-label">ARCADE</span>
              <span class="rack-val">PACKET HERO</span>
            </div>
            <div class="rack-unit">
              <span class="rack-label">LOCALE</span>
              <span class="rack-val">${safeLang.toUpperCase()} / ${dir.toUpperCase()}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="arcade-section pixel-box" id="game" aria-labelledby="game-heading">
        <div class="section-head">
          <div>
            <h2 id="game-heading">${escapeHtml(t.gameTitle)}</h2>
            <p class="section-sub">${escapeHtml(t.gameSubtitle)}</p>
          </div>
          <span class="pixel-badge badge-amber">60 FPS CANVAS</span>
        </div>

        <div class="arcade-layout">
          <div class="cabinet-wrap">
            <div class="hud-bar" aria-live="polite">
              <div class="hud-stat"><span>${escapeHtml(t.scoreLabel)}</span><strong id="hud-score">0</strong></div>
              <div class="hud-stat"><span>${escapeHtml(t.waveLabel)}</span><strong id="hud-wave">1</strong></div>
              <div class="hud-stat"><span>${escapeHtml(t.comboLabel)}</span><strong id="hud-combo">x1</strong></div>
              <div class="hud-stat"><span>${escapeHtml(t.livesLabel)}</span><strong id="hud-lives">♥♥♥</strong></div>
            </div>

            <div class="canvas-stage">
              <canvas id="packet-hero-canvas" width="640" height="400" aria-label="${escapeHtml(t.gameTitle)}"></canvas>
              <div class="game-overlay" id="game-overlay">
                <div class="overlay-card" id="overlay-idle">
                  <div class="sprite-legend">
                    <span class="legend-bad">SQLi / DDoS / Zero-Day = BLAST</span>
                    <span class="legend-good">200 OK / PR / ☕ = PASS / CATCH</span>
                  </div>
                  <button type="button" class="pixel-btn btn-primary btn-lg" id="btn-start-game">${escapeHtml(t.startBtn)}</button>
                </div>

                <div class="overlay-card hidden" id="overlay-gameover">
                  <h3 id="gameover-title">${escapeHtml(t.gameOverTitle)}</h3>
                  <p class="final-score-line">${escapeHtml(t.finalScoreLabel)}: <strong id="final-score-val">0</strong></p>
                  <form id="score-form" class="score-form">
                    <input type="text" id="player-name-input" maxlength="20" placeholder="${escapeHtml(t.namePlaceholder)}" autocomplete="nickname" />
                    <label class="anon-check">
                      <input type="checkbox" id="anon-checkbox" />
                      <span>${escapeHtml(t.anonLabel)}</span>
                    </label>
                    <p class="form-msg" id="score-form-msg" role="status"></p>
                    <div class="overlay-actions">
                      <button type="submit" class="pixel-btn btn-primary" id="btn-submit-score">${escapeHtml(t.submitScoreBtn)}</button>
                      <button type="button" class="pixel-btn btn-secondary" id="btn-play-again">${escapeHtml(t.playAgainBtn)}</button>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            <div class="touch-controls">
              <button type="button" class="pixel-btn touch-pad" id="touch-left" aria-label="Move Left">◀</button>
              <span class="controls-hint">${escapeHtml(t.controlsHint)}</span>
              <button type="button" class="pixel-btn touch-pad" id="touch-right" aria-label="Move Right">▶</button>
            </div>
          </div>

          <aside class="leaderboard-panel">
            <div class="lb-head">
              <h3>${escapeHtml(t.leaderboardTitle)}</h3>
              <button type="button" class="pixel-btn btn-mini" id="btn-refresh-lb" aria-label="Refresh">↻</button>
            </div>
            <ol class="leaderboard-list" id="leaderboard-list">
              ${initialLeaderboardHtml || '<li class="lb-empty">---</li>'}
            </ol>
          </aside>
        </div>
      </section>

      <section class="resume-section pixel-box" id="resume" aria-labelledby="resume-heading">
        <div class="section-head">
          <h2 id="resume-heading">${escapeHtml(t.resumeTitle)}</h2>
        </div>
        <div class="resume-grid">
          <div class="resume-col">
            <h3 class="col-title">${escapeHtml(t.expTitle)}</h3>
            <div class="timeline-list">
              ${experiences
                .map(
                  (item) => `
                <article class="pixel-card timeline-item">
                  <div class="item-top">
                    <h4>${escapeHtml(pickField(item, 'title', safeLang))}</h4>
                    <span class="period-tag">${escapeHtml(item.period_label || '')}</span>
                  </div>
                  <p class="item-sub">${escapeHtml(pickField(item, 'subtitle', safeLang))}</p>
                  <p class="item-body">${escapeHtml(pickField(item, 'body', safeLang))}</p>
                </article>`
                )
                .join('')}
            </div>
          </div>

          <div class="resume-col">
            <h3 class="col-title">${escapeHtml(t.eduTitle)}</h3>
            <div class="timeline-list">
              ${educations
                .map(
                  (item) => `
                <article class="pixel-card timeline-item">
                  <div class="item-top">
                    <h4>${escapeHtml(pickField(item, 'title', safeLang))}</h4>
                    <span class="period-tag">${escapeHtml(item.period_label || '')}</span>
                  </div>
                  <p class="item-sub">${escapeHtml(pickField(item, 'subtitle', safeLang))}</p>
                  <p class="item-body">${escapeHtml(pickField(item, 'body', safeLang))}</p>
                </article>`
                )
                .join('')}
            </div>

            <h3 class="col-title mt-gap">${escapeHtml(t.skillTitle)}</h3>
            <div class="skills-list">
              ${skills
                .map(
                  (item) => `
                <article class="pixel-card skill-card">
                  <h4>${escapeHtml(pickField(item, 'title', safeLang))}</h4>
                  <p class="item-sub">${escapeHtml(pickField(item, 'subtitle', safeLang))}</p>
                  <p class="item-body">${escapeHtml(pickField(item, 'body', safeLang))}</p>
                </article>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="projects-section pixel-box" id="projects" aria-labelledby="projects-heading">
        <div class="section-head">
          <h2 id="projects-heading">${escapeHtml(t.projectsTitle)}</h2>
        </div>
        <div class="projects-grid">
          ${projects
            .map((p) => {
              const stack = (p.tech_stack_list || [])
                .map((tech) => `<span class="tech-tag">${escapeHtml(tech)}</span>`)
                .join('');
              const repo = sanitizeUrl(p.repo_url);
              const live = sanitizeUrl(p.live_url);
              return `
              <article class="pixel-card project-card">
                <div class="project-top">
                  <h3><a href="/${safeLang}/projects/${encodeURIComponent(p.slug)}">${escapeHtml(pickField(p, 'title', safeLang))}</a></h3>
                  ${p.is_featured ? '<span class="pixel-badge badge-amber">★</span>' : ''}
                </div>
                <p class="item-body">${escapeHtml(pickField(p, 'summary', safeLang))}</p>
                <div class="tech-row">${stack}</div>
                <div class="project-links">
                  <a class="pixel-btn btn-mini" href="/${safeLang}/projects/${encodeURIComponent(p.slug)}">${escapeHtml(t.viewProject)}</a>
                  ${repo ? `<a class="pixel-btn btn-mini" href="${escapeHtml(repo)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.repoLink)}</a>` : ''}
                  ${live ? `<a class="pixel-btn btn-mini" href="${escapeHtml(live)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.liveLink)}</a>` : ''}
                </div>
              </article>`;
            })
            .join('')}
        </div>
      </section>

      <section class="connect-section pixel-box" id="connect" aria-labelledby="connect-heading">
        <div class="section-head">
          <div>
            <h2 id="connect-heading">${escapeHtml(t.connectTitle)}</h2>
            <p class="section-sub">${escapeHtml(t.connectNote)}</p>
          </div>
        </div>
        <div class="connect-grid">
          ${links
            .map((l) => {
              const safeUrl = sanitizeUrl(l.url, true);
              if (!safeUrl) return '';
              const isMail = safeUrl.startsWith('mailto:');
              return `
              <a class="pixel-card connect-card" href="${escapeHtml(safeUrl)}"${
                isMail ? '' : ' target="_blank" rel="noopener noreferrer"'
              }>
                <span class="connect-icon">${renderLinkIcon(l.icon_key)}</span>
                <span class="connect-meta">
                  <strong>${escapeHtml(pickField(l, 'label', safeLang))}</strong>
                  <small>${escapeHtml(l.platform)}</small>
                </span>
              </a>`;
            })
            .join('')}
        </div>
      </section>
    `;

  return `<!DOCTYPE html>
<html lang="${safeLang}" dir="${dir}" data-theme="${escapeHtml(activeTheme)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(pageDesc)}" />
  <meta name="keywords" content="${escapeHtml(keywords)}" />
  <meta name="theme-color" content="#0D1117" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <link rel="alternate" hreflang="fa" href="${escapeHtml(faAltUrl)}" />
  <link rel="alternate" hreflang="en" href="${escapeHtml(enAltUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(faAltUrl)}" />
  <meta property="og:type" content="${selectedProject ? 'article' : 'profile'}" />
  <meta property="og:title" content="${escapeHtml(pageTitle)}" />
  <meta property="og:description" content="${escapeHtml(pageDesc)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}" />
  <meta property="og:locale" content="${safeLang === 'fa' ? 'fa_IR' : 'en_US'}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(pageDesc)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />
  <link rel="stylesheet" href="/css/main.css" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body data-lang="${safeLang}" data-default-theme="${escapeHtml(activeTheme)}">
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="/${safeLang}/">
        ${renderPixelBrandSvg()}
        <span class="brand-text">${escapeHtml(ownerName)}</span>
      </a>
      <nav class="main-nav" aria-label="Primary">
        <a href="/${safeLang}/#game">${escapeHtml(t.navGame)}</a>
        <a href="/${safeLang}/#resume">${escapeHtml(t.navResume)}</a>
        <a href="/${safeLang}/#projects">${escapeHtml(t.navProjects)}</a>
        <a href="/${safeLang}/#connect">${escapeHtml(t.navConnect)}</a>
      </nav>
      <div class="header-tools">
        <button type="button" class="pixel-btn btn-mini" id="theme-toggle-btn" title="${escapeHtml(t.themeLabel)}">◈</button>
        <button type="button" class="pixel-btn btn-mini cmd-btn" id="cmd-open-btn">${escapeHtml(t.cmdHint)}</button>
        <a class="pixel-btn btn-mini lang-btn" href="${escapeHtml(switchHref)}" hreflang="${otherLang}" aria-label="${escapeHtml(t.langSwitchLabel)}">${escapeHtml(t.langSwitch)}</a>
      </div>
    </div>
  </header>

  <main class="container page-main">
    ${mainContent}
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span>© ${new Date().getFullYear()} ${escapeHtml(ownerName)}</span>
      <a class="fork-link" href="${escapeHtml(SITE_CONFIG.repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.forkCta)}</a>
    </div>
  </footer>

  <dialog id="cmd-modal" class="pixel-dialog" aria-label="${escapeHtml(t.cmdTitle)}">
    <div class="dialog-head">
      <strong>${escapeHtml(t.cmdTitle)}</strong>
      <button type="button" class="pixel-btn btn-mini" id="cmd-close-btn">✕</button>
    </div>
    <input type="search" id="cmd-search" placeholder="${escapeHtml(t.cmdPlaceholder)}" autocomplete="off" />
    <ul class="cmd-list" id="cmd-list">
      <li><button type="button" data-action="nav" data-target="/${safeLang}/#game">${escapeHtml(t.navGame)}</button></li>
      <li><button type="button" data-action="nav" data-target="/${safeLang}/#resume">${escapeHtml(t.navResume)}</button></li>
      <li><button type="button" data-action="nav" data-target="/${safeLang}/#projects">${escapeHtml(t.navProjects)}</button></li>
      <li><button type="button" data-action="nav" data-target="/${safeLang}/#connect">${escapeHtml(t.navConnect)}</button></li>
      <li><button type="button" data-action="theme">${escapeHtml(t.themeLabel)}: Cyber / Retro-GB / Paper</button></li>
      <li><button type="button" data-action="lang" data-target="${escapeHtml(switchHref)}">${escapeHtml(t.langSwitchLabel)}</button></li>
      <li><button type="button" data-action="print">${escapeHtml(t.printCta)}</button></li>
    </ul>
  </dialog>

  <script type="module" src="/js/app.js"></script>
</body>
</html>`;
}

function renderProjectDetailMain({ selectedProject, isProjectNotFound, safeLang, t }) {
  if (isProjectNotFound || !selectedProject) {
    return `
      <section class="pixel-box project-detail">
        <h1>${escapeHtml(t.notFoundTitle)}</h1>
        <p class="item-body">${escapeHtml(t.notFoundBody)}</p>
        <a class="pixel-btn btn-primary" href="/${safeLang}/">${escapeHtml(t.backHome)}</a>
      </section>`;
  }

  const stack = (selectedProject.tech_stack_list || [])
    .map((tech) => `<span class="tech-tag">${escapeHtml(tech)}</span>`)
    .join('');
  const repo = sanitizeUrl(selectedProject.repo_url);
  const live = sanitizeUrl(selectedProject.live_url);

  return `
    <article class="pixel-box project-detail">
      <div class="detail-nav">
        <a class="pixel-btn btn-mini" href="/${safeLang}/#projects">← ${escapeHtml(t.backHome)}</a>
      </div>
      <h1>${escapeHtml(pickField(selectedProject, 'title', safeLang))}</h1>
      <p class="hero-headline">${escapeHtml(pickField(selectedProject, 'summary', safeLang))}</p>
      <div class="tech-row">${stack}</div>
      <div class="detail-body">
        <p>${escapeHtml(pickField(selectedProject, 'description', safeLang))}</p>
      </div>
      <div class="hero-actions">
        ${repo ? `<a class="pixel-btn btn-primary" href="${escapeHtml(repo)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.repoLink)}</a>` : ''}
        ${live ? `<a class="pixel-btn btn-secondary" href="${escapeHtml(live)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.liveLink)}</a>` : ''}
      </div>
    </article>`;
}
