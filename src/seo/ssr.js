import { SITE_CONFIG } from '../../site.config.js';
import { escapeHtml, sanitizeAvatarData, sanitizeUrl } from '../config/security.js';

const UI_TEXT = {
  fa: {
    backBtn: 'بازگشت <',
    langSwitch: 'EN',
    langSwitchLabel: 'EN — Switch to English',
    homeSubtitle: 'رزومه تعاملی // آرکید',
    menuAbout: 'درباره من',
    menuProjects: 'پروژه‌ها',
    menuGame: 'شکار باگ‌ها (باگ نینجا)',
    menuConnect: 'ارتباط با من',
    menuRepo: 'مخزن گیت‌هاب',
    printCta: 'چاپ / خروجی PDF',
    expTitle: 'سوابق شغلی',
    eduTitle: 'تحصیلات',
    skillTitle: 'مهارت‌های فنی',
    langTitle: 'زبان‌ها',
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
    helperHitTitle: 'بزن (+۱۰)',
    helperHitDesc: 'باگ قرمز، هشدار، رعد گلیچ',
    helperAvoidTitle: 'نزن (-۱ جان)',
    helperAvoidDesc: 'کد سالم (Python، PHP، </>، Django)',
    submitScoreBtn: 'ثبت امتیاز',
    shareScoreBtn: 'اشتراک رکورد',
    leaderboardTitle: 'جدول برترین‌ها',
    afterTopBtn: 'رتبه‌های ۱۱ به بعد',
    loadMoreBtn: 'مشاهده رتبه‌های بیشتر',
    noAfterTopYet: 'هنوز امتیازی در رتبه‌های ۱۱ به بعد ثبت نشده است.',
    bugTeaserCta: 'باگ‌ها فرار کردن! شکارشون کن >',
    bugTeaserAria: 'ورود به مینی‌گیم باگ نینجا و شکار باگ‌ها',
    bugHopperLabel1: 'شکار باگ قرمز — شروع بازی',
    bugHopperLabel2: 'شکار باگ هشدار — شروع بازی',
    bugHopperLabel3: 'شکار رعد گلیچ — شروع بازی',
    notFoundTitle: 'پروژه پیدا نشد (404)',
    notFoundBody: 'پروژه مورد نظر در حال حاضر موجود نیست.'
  },
  en: {
    backBtn: '< BACK',
    langSwitch: 'فا',
    langSwitchLabel: 'فا — تغییر به فارسی',
    homeSubtitle: 'INTERACTIVE RESUME // ARCADE',
    menuAbout: 'ABOUT ME',
    menuProjects: 'PROJECTS',
    menuGame: 'PLAY BUG NINJA',
    menuConnect: "LET'S CONNECT",
    menuRepo: 'GITHUB REPOSITORY',
    printCta: 'PRINT / SAVE PDF',
    expTitle: 'EXPERIENCE',
    eduTitle: 'EDUCATION',
    skillTitle: 'SKILLS',
    langTitle: 'LANGUAGES',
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
    helperHitTitle: 'SLASH (+10)',
    helperHitDesc: 'Red Bug, Warning, Glitch Zap',
    helperAvoidTitle: 'AVOID (-1 ♥)',
    helperAvoidDesc: 'Healthy Code (Python, PHP, </>, Django)',
    submitScoreBtn: 'SUBMIT SCORE',
    shareScoreBtn: 'SHARE SCORE',
    leaderboardTitle: 'TOP SCORES',
    afterTopBtn: 'RANKS #11+',
    loadMoreBtn: 'LOAD MORE RANKS',
    noAfterTopYet: 'No ranks #11+ recorded yet.',
    bugTeaserCta: 'BUGS ESCAPED! CLICK TO PLAY >',
    bugTeaserAria: 'Play Bug Ninja pixel arcade mini-game',
    bugHopperLabel1: 'Catch red bug — Play Bug Ninja',
    bugHopperLabel2: 'Catch warning bug — Play Bug Ninja',
    bugHopperLabel3: 'Catch glitch zap — Play Bug Ninja',
    notFoundTitle: 'Project Not Found (404)',
    notFoundBody: 'The requested project could not be located.'
  }
};

const DEFAULT_LANGUAGES = [
  {
    code: 'fa',
    name_fa: 'فارسی',
    name_en: 'Persian (Farsi)',
    level_fa: 'زبان مادری',
    level_en: 'Native',
    proficiency: 100
  },
  {
    code: 'en',
    name_fa: 'انگلیسی',
    name_en: 'English',
    level_fa: 'مسلط (C1)',
    level_en: 'Fluent (C1)',
    proficiency: 85
  }
];

const BUG_SPRITE_PALETTE = {
  R: '#F05252',
  K: '#7F1D1D',
  Y: '#FCD34D',
  A: '#B45309',
  C: '#76E4F7',
  V: '#0D111A',
  W: '#F3F6FA'
};

const HOME_BUG_MATRICES = {
  bug: [
    '...R........R...',
    '....R......R....',
    '.....RRRRRR.....',
    '....RRRRRRRR....',
    '..RRKKRRRRKKRR..',
    '.RRKWWKKKKWWKRR.',
    '.RRRRRRRRRRRRRR.',
    'RRRRKRRRRRRKRRRR',
    'RR.RRKRRRRKRR.RR',
    'RR.RRRRRRRRRR.RR',
    '...RRRRKKRRRR...',
    '..RR.RRRRRR.RR..',
    '.RR..RR..RR..RR.',
    '.....R....R.....',
    '....R......R....',
    '................'
  ],
  warning: [
    '.......YY.......',
    '......YAAY......',
    '.....YAYYAY.....',
    '.....YA..AY.....',
    '....YAYVVYAY....',
    '....YAYVVYAY....',
    '...YAYYVVYYAY...',
    '...YAYYVVYYAY...',
    '..YAYYYVVYYYAY..',
    '..YAYYYYYYYYAY..',
    '.YAYYYYVVYYYYAY.',
    '.YAYYYYVVYYYYAY.',
    'YAYYYYYYYYYYYYAY',
    'YYYYYYYYYYYYYYYY',
    '.AAAAAAAAAAAAAA.',
    '................'
  ],
  zap: [
    '.......YYYYYY...',
    '......YYYYYY....',
    '.....YYYYYY.....',
    '....YYYYYY......',
    '...YYYYYYC......',
    '..YYYYYYYYYY....',
    '.YYYYYYYYYYYY...',
    '....CCCYYYYY....',
    '......YYYYY.....',
    '.....YYYYY......',
    '....YYYYY.......',
    '...YYYYR........',
    '..YYYY..........',
    '.YYY............',
    '.Y..............',
    '................'
  ]
};

function renderPixelMatrixSvg(rows, className = 'bug-sprite') {
  const rects = [];
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const fill = BUG_SPRITE_PALETTE[ch];
      if (!fill) {
        x++;
        continue;
      }
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) {
        w++;
      }
      rects.push(`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${fill}"/>`);
      x += w;
    }
  }
  return `<svg class="${className}" width="32" height="32" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${rects.join('')}</svg>`;
}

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
  return `<svg class="pixel-portrait" width="76" height="76" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
    <rect width="24" height="24" fill="#0D111A"/>
    <rect x="1" y="1" width="22" height="22" fill="#131926"/>
    <!-- Swept dark hair with shading -->
    <rect x="6" y="2" width="11" height="2" fill="#0F172A"/>
    <rect x="5" y="3" width="14" height="3" fill="#1E293B"/>
    <rect x="8" y="3" width="7" height="1" fill="#334155"/>
    <rect x="4" y="5" width="3" height="6" fill="#0F172A"/>
    <rect x="17" y="5" width="3" height="6" fill="#0F172A"/>
    <rect x="6" y="5" width="4" height="2" fill="#1E293B"/>
    <rect x="13" y="5" width="4" height="1" fill="#1E293B"/>
    <!-- Face & jaw shading -->
    <rect x="7" y="6" width="10" height="9" fill="#F4C7A1"/>
    <rect x="6" y="9" width="1" height="3" fill="#E5B086"/>
    <rect x="17" y="9" width="1" height="3" fill="#E5B086"/>
    <rect x="7" y="13" width="10" height="2" fill="#E5B086"/>
    <rect x="9" y="15" width="6" height="2" fill="#D99B72"/>
    <!-- Dark-rimmed glasses & lens glint + blinking pupils -->
    <rect x="6" y="8" width="5" height="4" fill="#090D14"/>
    <rect x="13" y="8" width="5" height="4" fill="#090D14"/>
    <rect x="11" y="9" width="2" height="1" fill="#090D14"/>
    <rect x="7" y="9" width="3" height="2" fill="#162238"/>
    <rect x="14" y="9" width="3" height="2" fill="#162238"/>
    <rect x="7" y="9" width="1" height="1" fill="#76E4F7"/>
    <rect x="14" y="9" width="1" height="1" fill="#76E4F7"/>
    <rect class="eye-blink" x="8" y="10" width="2" height="1" fill="#E2F6FF"/>
    <rect class="eye-blink" x="15" y="10" width="2" height="1" fill="#E2F6FF"/>
    <!-- Slight friendly smile -->
    <rect x="10" y="13" width="4" height="1" fill="#9C5B41"/>
    <rect x="14" y="12" width="1" height="1" fill="#B87356"/>
    <!-- Dark hoodie shading -->
    <rect x="3" y="17" width="18" height="7" fill="#1E2536"/>
    <rect x="5" y="17" width="14" height="2" fill="#2A3244"/>
    <rect x="8" y="17" width="8" height="3" fill="#151B28"/>
    <rect x="10" y="19" width="1" height="4" fill="#68F2A5"/>
    <rect x="13" y="19" width="1" height="4" fill="#68F2A5"/>
    <rect x="3" y="20" width="2" height="4" fill="#151B28"/>
    <rect x="19" y="20" width="2" height="4" fill="#151B28"/>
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
    .map((item) => {
      const title = escapeHtml(pickField(item, 'title', safeLang));
      const subtitle = escapeHtml(pickField(item, 'subtitle', safeLang));
      const period = escapeHtml(item.period_label || '');
      const subLine = [subtitle, period].filter(Boolean).join(' • ');
      const body = escapeHtml(pickField(item, 'body', safeLang));
      return `
              <article class="timeline-item">
                <h4>${title}</h4>
                ${subLine ? `<p class="item-sub">${subLine}</p>` : ''}
                ${body ? `<p class="item-body">${body}</p>` : ''}
              </article>`;
    })
    .join('');
}

function renderLanguageItems(languages, safeLang) {
  return languages
    .map((item) => {
      const rawName = pickField(item, 'name', safeLang);
      const rawLevel = pickField(item, 'level', safeLang);
      const name = escapeHtml(rawName);
      const level = escapeHtml(rawLevel);
      const code = escapeHtml(String(item.code || '').trim().toUpperCase());
      const rawPct = Number(item.proficiency);
      const pct = Number.isFinite(rawPct) ? Math.max(0, Math.min(100, Math.round(rawPct))) : 100;
      const ariaLabel = escapeHtml(`${rawName} — ${rawLevel} (${pct}%)`);
      return `
              <li class="lang-item">
                <div class="lang-row">
                  <span class="lang-name">${name}</span>
                  ${code ? `<span class="lang-code">${code}</span>` : ''}
                  <span class="lang-level">${level}</span>
                </div>
                <div class="lang-meter" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${ariaLabel}">
                  <span class="lang-meter-fill" style="width:${pct}%"></span>
                </div>
              </li>`;
    })
    .join('');
}

function renderLeaderboardItems(scores, startRank = 1, includeTopClasses = false) {
  return scores
    .map((s, idx) => {
      const rankNum = startRank + idx;
      const topClass = includeTopClasses && rankNum <= 3 ? ` class="lb-top-${rankNum}"` : '';
      const wave = Number(s.wave_reached ?? s.wave);
      const waveMeta = Number.isFinite(wave) && wave > 0 ? `<span class="lb-meta">W${wave}</span>` : '';
      return `
      <li${topClass}>
        <span class="lb-rank">${String(rankNum).padStart(2, '0')}</span>
        <span class="lb-name">${escapeHtml(s.player_name)}</span>
        ${waveMeta}
        <strong class="lb-score">${Number(s.score || 0)}</strong>
      </li>`;
    })
    .join('');
}

export function renderPortfolioHtml({
  origin,
  lang,
  data = {},
  languages,
  topScores = [],
  afterTopScores = [],
  totalScores,
  projectSlug = null
}) {
  const safeLang = lang === 'en' ? 'en' : 'fa';
  const otherLang = safeLang === 'fa' ? 'en' : 'fa';
  const dir = safeLang === 'fa' ? 'rtl' : 'ltr';
  const t = UI_TEXT[safeLang];
  const { profile = {}, resume = [], projects = [], links = [] } = data;
  const fallbackLanguages =
    Array.isArray(SITE_CONFIG.fallbackLanguages) && SITE_CONFIG.fallbackLanguages.length
      ? SITE_CONFIG.fallbackLanguages
      : DEFAULT_LANGUAGES;
  const resolvedLanguages =
    Array.isArray(languages) && languages.length
      ? languages
      : Array.isArray(data?.languages) && data.languages.length
        ? data.languages
        : fallbackLanguages;

  const ownerName = pickField(profile, 'display_name', safeLang);
  const headline = pickField(profile, 'headline', safeLang);
  const bio = pickField(profile, 'bio', safeLang);
  const rawKeywords = pickField(profile, 'seo_keywords', safeLang);
  const mergedKeywords = Array.from(
    new Set([
      ...String(rawKeywords || '')
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      ...resolvedLanguages.map((l) => pickField(l, 'name', safeLang)).filter(Boolean),
      ...(safeLang === 'fa'
        ? ['رزومه برنامه‌نویس', 'مینی‌گیم پیکسلی', 'باگ نینجا']
        : ['Developer Portfolio', 'Pixel Art Arcade', 'Bug Ninja'])
    ])
  ).join(', ');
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

  const pageDesc = selectedProject
    ? pickField(selectedProject, 'summary', safeLang)
    : isProjectNotFound
      ? t.notFoundBody
      : bio || headline;

  const sameAs = links
    .map((l) => sanitizeUrl(l.url, false))
    .filter((u) => u && !u.startsWith('mailto:'));

  const knowsLanguage = resolvedLanguages.map((l) => ({
    '@type': 'Language',
    name: pickField(l, 'name', safeLang),
    alternateName: String(l.code || '').trim().toLowerCase() || undefined
  }));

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
            knowsLanguage,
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
          },
          {
            '@type': 'VideoGame',
            name: safeLang === 'fa' ? SITE_CONFIG.gameTitle.fa : SITE_CONFIG.gameTitle.en,
            alternateName: safeLang === 'fa' ? 'Bug Ninja' : 'باگ نینجا',
            description:
              safeLang === 'fa'
                ? 'مینی‌گیم آرکید پیکسلی باگ نینجا: باگ‌ها و خطاهای نرم‌افزاری را شکار کنید و از کدهای سالم محافظت نمایید.'
                : 'Bug Ninja retro pixel-art arcade mini-game: slash escaped software bugs while protecting healthy production code.',
            applicationCategory: 'GameApplication',
            operatingSystem: 'Web Browser',
            genre: 'Arcade',
            inLanguage: ['fa', 'en'],
            url: `${origin}/${safeLang}/#game`,
            author: { '@type': 'Person', name: ownerName }
          }
        ]
      };

  const experiences = resume.filter((r) => r.section_type === 'experience');
  const educations = resume.filter((r) => r.section_type === 'education');
  const skills = resume.filter((r) => r.section_type === 'skill');

  const topList = topScores.slice(0, 10);
  const afterList = Array.isArray(afterTopScores) ? afterTopScores : [];
  const resolvedTotal =
    Number.isFinite(Number(totalScores)) && Number(totalScores) > 0
      ? Number(totalScores)
      : topList.length + afterList.length;
  const hasMoreAfterTop = resolvedTotal > 10 + afterList.length;
  const afterCountLabel = afterList.length
    ? ` (${hasMoreAfterTop ? `${afterList.length}+` : afterList.length})`
    : '';

  const initialLeaderboardHtml = renderLeaderboardItems(topList, 1, true);
  const afterLeaderboardHtml = renderLeaderboardItems(afterList, 11, false);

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
        <div class="pixel-stars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="home-hero">
          <div class="home-emblem">${renderCodeEmblemSvg()}</div>
          <h1 id="home-name" class="home-title">${escapeHtml(ownerName)}</h1>
          <p class="home-subtitle">${escapeHtml(t.homeSubtitle)}<span class="pixel-cursor" aria-hidden="true">_</span></p>
        </div>
        <nav class="home-menu" aria-label="Primary">
          <button type="button" class="pixel-menu-btn is-primary" data-view="about"><span>${escapeHtml(t.menuAbout)}</span><span class="menu-arrow" aria-hidden="true">&gt;</span></button>
          <button type="button" class="pixel-menu-btn" data-view="projects"><span>${escapeHtml(t.menuProjects)}</span><span class="menu-arrow" aria-hidden="true">&gt;</span></button>
          <button type="button" class="pixel-menu-btn" data-view="game"><span>${escapeHtml(t.menuGame)}</span><span class="menu-arrow" aria-hidden="true">&gt;</span></button>
          <button type="button" class="pixel-menu-btn" data-view="connect"><span>${escapeHtml(t.menuConnect)}</span><span class="menu-arrow" aria-hidden="true">&gt;</span></button>
          <a class="pixel-menu-btn is-external" href="${escapeHtml(SITE_CONFIG.repoUrl)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(t.menuRepo)}</span><span class="menu-arrow" aria-hidden="true">&gt;</span></a>
        </nav>
        <div class="home-bug-stage" id="home-bug-stage">
          <button type="button" class="bug-hopper bug-hopper-1" data-view="game" aria-label="${escapeHtml(t.bugHopperLabel1)}">
            ${renderPixelMatrixSvg(HOME_BUG_MATRICES.bug, 'bug-sprite')}
            <span class="bug-shadow" aria-hidden="true"></span>
          </button>
          <button type="button" class="bug-hopper bug-hopper-2" data-view="game" aria-label="${escapeHtml(t.bugHopperLabel2)}">
            ${renderPixelMatrixSvg(HOME_BUG_MATRICES.warning, 'bug-sprite')}
            <span class="bug-shadow" aria-hidden="true"></span>
          </button>
          <button type="button" class="bug-hopper bug-hopper-3" data-view="game" aria-label="${escapeHtml(t.bugHopperLabel3)}">
            ${renderPixelMatrixSvg(HOME_BUG_MATRICES.zap, 'bug-sprite')}
            <span class="bug-shadow" aria-hidden="true"></span>
          </button>
          <button type="button" class="bug-teaser-pill" data-view="game" aria-label="${escapeHtml(t.bugTeaserAria)}">${escapeHtml(t.bugTeaserCta)}</button>
        </div>
        <footer class="home-footer">
          <span>v1.0</span>
        </footer>
      </section>

      <section id="view-about" class="view" aria-labelledby="about-heading">
        <article class="pixel-card about-profile-card">
          <div class="about-profile-head">
            <div class="pixel-portrait-frame">${
              sanitizeAvatarData(profile.avatar_data)
                ? `<img class="pixel-portrait-img" src="${escapeHtml(sanitizeAvatarData(profile.avatar_data))}" alt="${escapeHtml(ownerName)}" width="76" height="76" />`
                : renderDevPortraitSvg()
            }</div>
            <div class="about-profile-meta">
              <h2 id="about-heading" class="about-name">${escapeHtml(ownerName)}</h2>
              <p class="about-headline">${escapeHtml(headline)}</p>
            </div>
          </div>
          ${bio
            .split(/(?:\\n){2,}|\n{2,}/)
            .map((p) => p.replace(/\\n/g, ' ').trim())
            .filter(Boolean)
            .map((p) => `<p class="about-bio">${escapeHtml(p)}</p>`)
            .join('')}
        </article>

        <div class="pixel-card about-section-card">
          <h3 class="card-heading">${escapeHtml(t.skillTitle)}</h3>
          <div class="skill-chips">${renderSkillChips(skills, safeLang)}</div>
        </div>

        <div class="pixel-card about-section-card about-languages-card">
          <h3 class="card-heading">${escapeHtml(t.langTitle)}</h3>
          <ul class="lang-grid">
            ${renderLanguageItems(resolvedLanguages, safeLang)}
          </ul>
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

        <div class="about-actions-bottom">
          <button type="button" class="pixel-btn btn-mint" id="print-cv-btn">${escapeHtml(t.printCta)}</button>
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
                <div class="game-helper" aria-label="${escapeHtml(t.gameTitle)}">
                  <div class="helper-row helper-hit">
                    <div class="helper-icons">
                      <canvas class="helper-sprite" data-sprite="bug" width="24" height="24" aria-hidden="true"></canvas>
                      <canvas class="helper-sprite" data-sprite="warning" width="24" height="24" aria-hidden="true"></canvas>
                      <canvas class="helper-sprite" data-sprite="zap" width="24" height="24" aria-hidden="true"></canvas>
                    </div>
                    <div class="helper-text">
                      <strong>${escapeHtml(t.helperHitTitle)}</strong>
                      <span>${escapeHtml(t.helperHitDesc)}</span>
                    </div>
                  </div>
                  <div class="helper-row helper-avoid">
                    <div class="helper-icons">
                      <canvas class="helper-sprite" data-sprite="python" width="24" height="24" aria-hidden="true"></canvas>
                      <canvas class="helper-sprite" data-sprite="php" width="24" height="24" aria-hidden="true"></canvas>
                      <canvas class="helper-sprite" data-sprite="codeTag" width="24" height="24" aria-hidden="true"></canvas>
                      <canvas class="helper-sprite" data-sprite="django" width="24" height="24" aria-hidden="true"></canvas>
                    </div>
                    <div class="helper-text">
                      <strong>${escapeHtml(t.helperAvoidTitle)}</strong>
                      <span>${escapeHtml(t.helperAvoidDesc)}</span>
                    </div>
                  </div>
                </div>
                <button type="button" class="pixel-btn btn-mint btn-lg" id="btn-start-game">${escapeHtml(t.startBtn)}</button>
              </div>
            </div>
          </div>
          <div class="game-helper-strip" aria-hidden="true">
            <span class="strip-hit">✓ ${escapeHtml(t.helperHitTitle)}: ${escapeHtml(t.helperHitDesc)}</span>
            <span class="strip-avoid">✕ ${escapeHtml(t.helperAvoidTitle)}: ${escapeHtml(t.helperAvoidDesc)}</span>
          </div>
        </div>

        <div id="game-over-pane" class="game-pane hidden">
          <div class="pixel-card gameover-card">
            <h3 class="gameover-title">${escapeHtml(t.gameOverTitle)}</h3>
            <p class="final-score-line">${escapeHtml(t.finalScoreLabel)}: <strong id="final-score-val">0</strong></p>
            <form id="score-form" class="score-form">
              <input type="text" id="player-name-input" maxlength="20" placeholder="${escapeHtml(t.namePlaceholder)}" autocomplete="off" required />
              <p class="form-msg" id="score-form-msg" role="status"></p>
              <div class="gameover-actions">
                <button type="submit" class="pixel-btn btn-mint" id="btn-submit-score">${escapeHtml(t.submitScoreBtn)}</button>
                <button type="button" class="pixel-btn btn-secondary" id="btn-play-again">${escapeHtml(t.playAgainBtn)}</button>
                <button type="button" class="pixel-btn btn-mini hidden" id="btn-share-score">${escapeHtml(t.shareScoreBtn)}</button>
              </div>
            </form>
          </div>

          <aside class="pixel-card leaderboard-panel">
            <div class="lb-head">
              <h3>${escapeHtml(t.leaderboardTitle)}</h3>
            </div>
            <div id="player-rank-banner" class="player-rank-banner hidden" role="status"></div>
            <ol class="leaderboard-list" id="leaderboard-list">
              ${initialLeaderboardHtml || '<li class="lb-empty">---</li>'}
            </ol>
            <div id="leaderboard-after-section" class="lb-after-section">
              <button type="button" id="btn-toggle-after-top" class="pixel-btn btn-mini lb-after-toggle" aria-expanded="false" aria-controls="leaderboard-after-wrap">
                <span>${escapeHtml(t.afterTopBtn)}</span><span id="after-top-count">${afterCountLabel}</span>
              </button>
              <div id="leaderboard-after-wrap" class="lb-after-wrap hidden">
                <ol class="leaderboard-list leaderboard-after-list" id="leaderboard-after-list" start="11">
                  ${afterLeaderboardHtml || `<li class="lb-empty">${escapeHtml(t.noAfterTopYet)}</li>`}
                </ol>
                <button type="button" id="btn-load-more-scores" class="pixel-btn btn-mini lb-load-more${hasMoreAfterTop ? '' : ' hidden'}">${escapeHtml(t.loadMoreBtn)}</button>
              </div>
            </div>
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
  <meta name="keywords" content="${escapeHtml(mergedKeywords)}" />
  <meta name="robots" content="${isProjectNotFound ? 'noindex, follow' : 'index, follow'}" />
  <meta name="theme-color" content="#0D111A" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <link rel="alternate" hreflang="fa" href="${escapeHtml(faAltUrl)}" />
  <link rel="alternate" hreflang="en" href="${escapeHtml(enAltUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(faAltUrl)}" />
  <meta property="og:site_name" content="${escapeHtml(ownerName)}" />
  <meta property="og:type" content="${selectedProject ? 'article' : 'profile'}" />
  <meta property="og:title" content="${escapeHtml(pageTitle)}" />
  <meta property="og:description" content="${escapeHtml(pageDesc)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}" />
  <meta property="og:image:alt" content="${escapeHtml(pageTitle)}" />
  <meta property="og:locale" content="${safeLang === 'fa' ? 'fa_IR' : 'en_US'}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(pageDesc)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />
  <meta name="twitter:image:alt" content="${escapeHtml(pageTitle)}" />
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
