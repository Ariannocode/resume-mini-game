import { SITE_CONFIG } from '../../site.config.js';
import { escapeHtml, sanitizeUrl } from '../config/security.js';

const UI_TEXT = {
  fa: {
    backBtn: 'بازگشت <',
    langSwitch: 'EN',
    langSwitchLabel: 'EN — Switch to English',
    homeSubtitle: 'وب‌سایت رزومه',
    menuAbout: 'درباره من',
    menuProjects: 'پروژه‌ها',
    menuGame: 'شروع بازی',
    menuConnect: 'ارتباط با من',
    menuRepo: 'مخزن گیت‌هاب',
    printCta: 'چاپ / خروجی PDF',
    statLvlLabel: 'سطح',
    statLvlVal: 'ارشد',
    statClassLabel: 'تخصص',
    statClassVal: 'فول‌استک',
    statFuelLabel: 'سوخت',
    statFuelVal: 'قهوه ☕',
    expTitle: 'سوابق شغلی',
    eduTitle: 'تحصیلات',
    skillTitle: 'مهارت‌های فنی',
    projectsTitle: 'پروژه‌ها',
    viewProject: 'جزئیات پروژه',
    repoLink: 'سورس کد',
    liveLink: 'دموی زنده',
    backHome: 'بازگشت به خانه',
    selectChannel: 'یک مسیر ارتباطی انتخاب کنید',
    gameTitle: 'باگ نینجا',
    gameSubtitle: 'باگ‌ها (قرمز/هشدار/گلیچ) را ببرید (+۱۰) و از فایل‌های سالم کد دوری کنید!',
    scoreLabel: 'امتیاز',
    livesLabel: 'جان',
    startBtn: 'شروع بازی',
    playAgainBtn: 'بازی مجدد',
    gameOverTitle: 'پایان بازی',
    finalScoreLabel: 'امتیاز نهایی',
    namePlaceholder: 'نام شما_',
    anonLabel: 'ثبت به‌صورت ناشناس',
    submitScoreBtn: 'ثبت امتیاز',
    leaderboardTitle: 'جدول برترین‌ها',
    notFoundTitle: 'پروژه پیدا نشد (404)',
    notFoundBody: 'پروژه مورد نظر در حال حاضر موجود نیست.'
  },
  en: {
    backBtn: '< BACK',
    langSwitch: 'فا',
    langSwitchLabel: 'فا — تغییر به فارسی',
    homeSubtitle: 'RESUME WEBSITE',
    menuAbout: 'ABOUT ME',
    menuProjects: 'PROJECTS',
    menuGame: 'PLAY A GAME',
    menuConnect: "LET'S CONNECT",
    menuRepo: 'GITHUB REPOSITORY',
    printCta: 'PRINT / SAVE PDF',
    statLvlLabel: 'LVL',
    statLvlVal: 'SENIOR',
    statClassLabel: 'CLASS',
    statClassVal: 'FULL-STACK',
    statFuelLabel: 'FUEL',
    statFuelVal: 'COFFEE',
    expTitle: 'EXPERIENCE',
    eduTitle: 'EDUCATION',
    skillTitle: 'SKILLS',
    projectsTitle: 'PROJECTS',
    viewProject: 'DETAILS',
    repoLink: 'SOURCE CODE',
    liveLink: 'LIVE DEMO',
    backHome: 'BACK HOME',
    selectChannel: 'SELECT A CHANNEL',
    gameTitle: 'BUG NINJA',
    gameSubtitle: 'Slash bugs (beetle, warning, glitch) for +10 pts. Avoid healthy code files!',
    scoreLabel: 'SCORE',
    livesLabel: 'LIVES',
    startBtn: 'START GAME',
    playAgainBtn: 'PLAY AGAIN',
    gameOverTitle: 'GAME OVER',
    finalScoreLabel: 'FINAL SCORE',
    namePlaceholder: 'ENTER NAME_',
    anonLabel: 'SUBMIT ANONYMOUSLY',
    submitScoreBtn: 'SUBMIT SCORE',
    leaderboardTitle: 'TOP SCORES',
    notFoundTitle: 'Project Not Found (404)',
    notFoundBody: 'The requested project could not be located.'
  }
};

function pickField(row, base, lang) {
  return lang === 'fa' ? row[`${base}_fa`] || row[`${base}_en`] || '' : row[`${base}_en`] || row[`${base}_fa`] || '';
}

function renderCodeEmblemSvg() {
  return `<svg class="pixel-emblem" width="56" height="56" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="4" y="4" width="2" height="2" fill="#68F2A5"/>
    <rect x="2" y="6" width="2" height="2" fill="#68F2A5"/>
    <rect x="0" y="8" width="2" height="2" fill="#68F2A5"/>
    <rect x="2" y="10" width="2" height="2" fill="#68F2A5"/>
    <rect x="4" y="12" width="2" height="2" fill="#68F2A5"/>
    <rect x="9" y="3" width="2" height="2" fill="#76E4F7"/>
    <rect x="8" y="5" width="2" height="3" fill="#76E4F7"/>
    <rect x="7" y="8" width="2" height="3" fill="#76E4F7"/>
    <rect x="6" y="11" width="2" height="2" fill="#76E4F7"/>
    <rect x="10" y="4" width="2" height="2" fill="#68F2A5"/>
    <rect x="12" y="6" width="2" height="2" fill="#68F2A5"/>
    <rect x="14" y="8" width="2" height="2" fill="#68F2A5"/>
    <rect x="12" y="10" width="2" height="2" fill="#68F2A5"/>
    <rect x="10" y="12" width="2" height="2" fill="#68F2A5"/>
  </svg>`;
}

function renderDevPortraitSvg() {
  return `<svg class="pixel-portrait" width="48" height="48" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
    <rect width="16" height="16" fill="#0D111A"/>
    <!-- Dark hair -->
    <rect x="4" y="1" width="8" height="2" fill="#1E293B"/>
    <rect x="3" y="2" width="10" height="3" fill="#111827"/>
    <rect x="3" y="5" width="2" height="3" fill="#111827"/>
    <rect x="11" y="5" width="2" height="3" fill="#111827"/>
    <!-- Face -->
    <rect x="5" y="4" width="6" height="6" fill="#F2C6A0"/>
    <rect x="6" y="9" width="4" height="2" fill="#E3AE84"/>
    <!-- Glasses -->
    <rect x="4" y="5" width="3" height="3" fill="#0D111A"/>
    <rect x="9" y="5" width="3" height="3" fill="#0D111A"/>
    <rect x="7" y="6" width="2" height="1" fill="#0D111A"/>
    <rect class="eye-blink" x="5" y="6" width="1" height="1" fill="#76E4F7"/>
    <rect class="eye-blink" x="10" y="6" width="1" height="1" fill="#76E4F7"/>
    <!-- Smile -->
    <rect x="7" y="8" width="2" height="1" fill="#8C5239"/>
    <!-- Hoodie -->
    <rect x="2" y="11" width="12" height="5" fill="#2A3244"/>
    <rect x="4" y="11" width="8" height="2" fill="#1E2536"/>
    <rect x="6" y="12" width="1" height="3" fill="#68F2A5"/>
    <rect x="9" y="12" width="1" height="3" fill="#68F2A5"/>
  </svg>`;
}

function renderLinkIcon(iconKey) {
  const map = {
    email: `<svg width="24" height="24" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="1" y="3" width="14" height="10" fill="none" stroke="currentColor" stroke-width="2"/>
      <rect x="2" y="4" width="2" height="2" fill="currentColor"/>
      <rect x="4" y="6" width="2" height="2" fill="currentColor"/>
      <rect x="6" y="8" width="4" height="2" fill="currentColor"/>
      <rect x="10" y="6" width="2" height="2" fill="currentColor"/>
      <rect x="12" y="4" width="2" height="2" fill="currentColor"/>
    </svg>`,
    github: `<svg width="24" height="24" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="3" y="2" width="2" height="2" fill="currentColor"/>
      <rect x="11" y="2" width="2" height="2" fill="currentColor"/>
      <rect x="3" y="4" width="10" height="7" fill="currentColor"/>
      <rect x="2" y="6" width="12" height="3" fill="currentColor"/>
      <rect x="5" y="6" width="2" height="2" fill="#0D111A"/>
      <rect x="9" y="6" width="2" height="2" fill="#0D111A"/>
      <rect x="5" y="11" width="6" height="3" fill="currentColor"/>
      <rect x="3" y="10" width="2" height="2" fill="currentColor"/>
    </svg>`,
    instagram: `<svg width="24" height="24" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="2" y="2" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"/>
      <rect x="6" y="6" width="4" height="4" fill="currentColor"/>
      <rect x="7" y="7" width="2" height="2" fill="#0D111A"/>
      <rect x="10" y="4" width="2" height="2" fill="currentColor"/>
    </svg>`,
    telegram: `<svg width="24" height="24" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="11" y="2" width="3" height="2" fill="currentColor"/>
      <rect x="7" y="4" width="7" height="2" fill="currentColor"/>
      <rect x="2" y="6" width="11" height="2" fill="currentColor"/>
      <rect x="4" y="8" width="8" height="2" fill="currentColor"/>
      <rect x="6" y="10" width="5" height="2" fill="currentColor"/>
      <rect x="8" y="12" width="2" height="2" fill="currentColor"/>
    </svg>`
  };
  return map[iconKey] || map.github;
}

function renderSkillChips(skills, safeLang) {
  const chips = [];
  for (const item of skills) {
    const sub = pickField(item, 'subtitle', safeLang);
    const title = pickField(item, 'title', safeLang);
    const parts = sub
      ? sub
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [title];
    for (const chip of parts) {
      if (chip) {
        chips.push(`<span class="skill-chip">${escapeHtml(chip)}</span>`);
      }
    }
  }
  return chips.join('');
}

function renderTimelineItems(items, safeLang) {
  return items
    .map(
      (item) => `
              <article class="timeline-item">
                <div class="timeline-node" aria-hidden="true"></div>
                <div class="timeline-content">
                  <div class="item-top">
                    <h4>${escapeHtml(pickField(item, 'title', safeLang))}</h4>
                    <span class="period-tag">${escapeHtml(item.period_label || '')}</span>
                  </div>
                  <p class="item-sub">${escapeHtml(pickField(item, 'subtitle', safeLang))}</p>
                  <p class="item-body">${escapeHtml(pickField(item, 'body', safeLang))}</p>
                </div>
              </article>`
    )
    .join('');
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
        <span class="lb-rank">${String(idx + 1).padStart(2, '0')}</span>
        <span class="lb-name">${escapeHtml(s.player_name)}</span>
        <strong class="lb-score">${Number(s.score || 0)}</strong>
      </li>`
    )
    .join('');

  const topBarHtml = projectSlug
    ? `
      <header id="top-bar" class="top-bar">
        <a id="btn-back" class="pixel-btn btn-back" href="/${safeLang}/#projects">${escapeHtml(t.backBtn)}</a>
        <span id="top-title" class="top-title">${escapeHtml(t.projectsTitle)}</span>
        <a class="lang-pill" href="${escapeHtml(switchHref)}" hreflang="${otherLang}" aria-label="${escapeHtml(t.langSwitchLabel)}">${escapeHtml(t.langSwitch)}</a>
      </header>`
    : `
      <header id="top-bar" class="top-bar is-home">
        <button type="button" id="btn-back" class="pixel-btn btn-back">${escapeHtml(t.backBtn)}</button>
        <span id="top-title" class="top-title"></span>
        <a class="lang-pill" href="${escapeHtml(switchHref)}" hreflang="${otherLang}" aria-label="${escapeHtml(t.langSwitchLabel)}">${escapeHtml(t.langSwitch)}</a>
      </header>`;

  const mainContent = projectSlug
    ? renderProjectDetailMain({ selectedProject, isProjectNotFound, safeLang, t })
    : `
      <section id="view-home" class="view active" aria-labelledby="home-name">
        <div class="home-hero">
          <div class="home-emblem">${renderCodeEmblemSvg()}</div>
          <h1 id="home-name" class="home-title">${escapeHtml(ownerName)}</h1>
          <p class="home-subtitle">${escapeHtml(t.homeSubtitle)}</p>
        </div>
        <nav class="home-menu" aria-label="Primary">
          <button type="button" class="pixel-menu-btn is-primary" data-view="about">${escapeHtml(t.menuAbout)}</button>
          <button type="button" class="pixel-menu-btn" data-view="projects">${escapeHtml(t.menuProjects)}</button>
          <button type="button" class="pixel-menu-btn" data-view="game">${escapeHtml(t.menuGame)}</button>
          <button type="button" class="pixel-menu-btn" data-view="connect">${escapeHtml(t.menuConnect)}</button>
          <a class="pixel-menu-btn is-external" href="${escapeHtml(SITE_CONFIG.repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.menuRepo)}</a>
        </nav>
        <footer class="home-footer">
          <span>v1.0</span>
        </footer>
      </section>

      <section id="view-about" class="view" aria-labelledby="about-heading">
        <article class="pixel-card about-profile-card">
          <div class="about-profile-head">
            <div class="pixel-portrait-frame">${renderDevPortraitSvg()}</div>
            <div class="about-profile-meta">
              <h2 id="about-heading" class="about-name">${escapeHtml(ownerName)}</h2>
              <p class="about-headline">${escapeHtml(headline)}</p>
            </div>
          </div>
          ${
            nowStatus
              ? `<div class="status-pill"><span class="status-led" aria-hidden="true"></span><span>${escapeHtml(nowStatus)}</span></div>`
              : ''
          }
          <p class="about-bio">${escapeHtml(bio)}</p>
          <div class="rpg-stats-row">
            <div class="rpg-stat">
              <span class="rpg-stat-label">${escapeHtml(t.statLvlLabel)}</span>
              <strong class="rpg-stat-val">${escapeHtml(t.statLvlVal)}</strong>
            </div>
            <div class="rpg-stat">
              <span class="rpg-stat-label">${escapeHtml(t.statClassLabel)}</span>
              <strong class="rpg-stat-val">${escapeHtml(t.statClassVal)}</strong>
            </div>
            <div class="rpg-stat">
              <span class="rpg-stat-label">${escapeHtml(t.statFuelLabel)}</span>
              <strong class="rpg-stat-val">${escapeHtml(t.statFuelVal)}</strong>
            </div>
          </div>
          <div class="about-actions">
            <button type="button" class="pixel-btn btn-mint" id="print-cv-btn">${escapeHtml(t.printCta)}</button>
          </div>
        </article>

        <div class="pixel-card about-section-card">
          <h3 class="card-heading">${escapeHtml(t.skillTitle)}</h3>
          <div class="skill-chips">${renderSkillChips(skills, safeLang)}</div>
        </div>

        <div class="pixel-card about-section-card">
          <h3 class="card-heading">${escapeHtml(t.expTitle)}</h3>
          <div class="timeline-list">
            ${renderTimelineItems(experiences, safeLang)}
          </div>
        </div>

        <div class="pixel-card about-section-card">
          <h3 class="card-heading">${escapeHtml(t.eduTitle)}</h3>
          <div class="timeline-list">
            ${renderTimelineItems(educations, safeLang)}
          </div>
        </div>
      </section>

      <section id="view-projects" class="view" aria-labelledby="projects-heading">
        <h2 id="projects-heading" class="section-label">${escapeHtml(t.projectsTitle)}</h2>
        <div class="projects-list">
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
                  ${p.is_featured ? '<span class="pixel-badge badge-mint">★</span>' : ''}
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

      <section id="view-connect" class="view" aria-labelledby="connect-heading">
        <h2 id="connect-heading" class="connect-kicker">${escapeHtml(t.selectChannel)}</h2>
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
                  <small>${escapeHtml(String(l.platform || '').toUpperCase())}</small>
                </span>
              </a>`;
            })
            .join('')}
        </div>
      </section>

      <section id="view-game" class="view" aria-labelledby="game-heading">
        <div id="game-play-pane" class="game-pane">
          <div class="game-hud" aria-live="polite">
            <div class="hud-score" id="hud-score">${escapeHtml(t.scoreLabel)}: 0</div>
            <div class="hud-lives" id="hud-lives" aria-label="${escapeHtml(t.livesLabel)}">♥♥♥</div>
          </div>

          <div class="canvas-stage">
            <canvas id="bug-ninja-canvas" width="420" height="580" aria-label="${escapeHtml(t.gameTitle)}"></canvas>
            <div class="game-overlay" id="game-start-overlay">
              <div class="overlay-card">
                <h2 id="game-heading" class="game-title">${escapeHtml(t.gameTitle)}</h2>
                <p class="game-subtitle">${escapeHtml(t.gameSubtitle)}</p>
                <button type="button" class="pixel-btn btn-mint btn-lg" id="btn-start-game">${escapeHtml(t.startBtn)}</button>
              </div>
            </div>
          </div>
        </div>

        <div id="game-over-pane" class="game-pane hidden">
          <div class="pixel-card gameover-card">
            <h3 class="gameover-title">${escapeHtml(t.gameOverTitle)}</h3>
            <p class="final-score-line">${escapeHtml(t.finalScoreLabel)}: <strong id="final-score-val">0</strong></p>
            <form id="score-form" class="score-form">
              <input type="text" id="player-name-input" maxlength="20" placeholder="${escapeHtml(t.namePlaceholder)}" autocomplete="off" />
              <label class="anon-check">
                <input type="checkbox" id="anon-checkbox" />
                <span>${escapeHtml(t.anonLabel)}</span>
              </label>
              <p class="form-msg" id="score-form-msg" role="status"></p>
              <div class="gameover-actions">
                <button type="submit" class="pixel-btn btn-mint" id="btn-submit-score">${escapeHtml(t.submitScoreBtn)}</button>
                <button type="button" class="pixel-btn btn-secondary" id="btn-play-again">${escapeHtml(t.playAgainBtn)}</button>
              </div>
            </form>
          </div>

          <aside class="pixel-card leaderboard-panel">
            <div class="lb-head">
              <h3>${escapeHtml(t.leaderboardTitle)}</h3>
            </div>
            <ol class="leaderboard-list" id="leaderboard-list">
              ${initialLeaderboardHtml || '<li class="lb-empty">---</li>'}
            </ol>
          </aside>
        </div>
      </section>
    `;

  return `<!DOCTYPE html>
<html lang="${safeLang}" dir="${dir}" data-theme="${escapeHtml(activeTheme)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(pageDesc)}" />
  <meta name="keywords" content="${escapeHtml(keywords)}" />
  <meta name="theme-color" content="#0D111A" />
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
  <link rel="preload" href="/fonts/unixel.woff2" as="font" type="font/woff2" crossorigin />${
    safeLang === 'en' ? '\n  <link rel="preload" href="/fonts/silkscreen.woff2" as="font" type="font/woff2" crossorigin />' : ''
  }
  <link rel="stylesheet" href="/css/main.css" />
  <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
</head>
<body data-lang="${safeLang}" data-default-theme="${escapeHtml(activeTheme)}">
  <main class="app-shell">
    ${topBarHtml}
    ${mainContent}
  </main>

  <script type="module" src="/js/app.js"></script>
</body>
</html>`;
}

function renderProjectDetailMain({ selectedProject, isProjectNotFound, safeLang, t }) {
  if (isProjectNotFound || !selectedProject) {
    return `
      <section class="pixel-card project-detail">
        <h1>${escapeHtml(t.notFoundTitle)}</h1>
        <p class="item-body">${escapeHtml(t.notFoundBody)}</p>
        <a class="pixel-btn btn-mint" href="/${safeLang}/">${escapeHtml(t.backHome)}</a>
      </section>`;
  }

  const stack = (selectedProject.tech_stack_list || [])
    .map((tech) => `<span class="tech-tag">${escapeHtml(tech)}</span>`)
    .join('');
  const repo = sanitizeUrl(selectedProject.repo_url);
  const live = sanitizeUrl(selectedProject.live_url);

  return `
    <article class="pixel-card project-detail">
      <h1>${escapeHtml(pickField(selectedProject, 'title', safeLang))}</h1>
      <p class="about-headline">${escapeHtml(pickField(selectedProject, 'summary', safeLang))}</p>
      <div class="tech-row">${stack}</div>
      <div class="detail-body">
        <p>${escapeHtml(pickField(selectedProject, 'description', safeLang))}</p>
      </div>
      <div class="project-links">
        ${repo ? `<a class="pixel-btn btn-mint" href="${escapeHtml(repo)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.repoLink)}</a>` : ''}
        ${live ? `<a class="pixel-btn btn-secondary" href="${escapeHtml(live)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.liveLink)}</a>` : ''}
      </div>
    </article>`;
}
