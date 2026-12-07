import { SITE_CONFIG } from '../../site.config.js';

const DEFAULT_LLMS_LANGUAGES = [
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
    level_fa: 'مسلط (حرفه‌ای / C1)',
    level_en: 'Fluent (Professional / C1)',
    proficiency: 85
  }
];

export function renderLlmsTxt(originOrOpts, dataArg) {
  const opts =
    typeof originOrOpts === 'object' && originOrOpts !== null && !Array.isArray(originOrOpts)
      ? originOrOpts
      : { origin: originOrOpts, ...(dataArg || {}) };

  const { origin = '', profile = {}, resume = [], projects = [], links = [], languages } = opts;
  const fallbackProfile = SITE_CONFIG.fallbackProfile || {};
  const nameEn = profile.display_name_en || fallbackProfile.display_name_en || '';
  const nameFa = profile.display_name_fa || fallbackProfile.display_name_fa || '';
  const headlineEn = profile.headline_en || fallbackProfile.headline_en || '';
  const headlineFa = profile.headline_fa || fallbackProfile.headline_fa || '';
  const bioEn = String(profile.bio_en || fallbackProfile.bio_en || '').replace(/\\n/g, '\n');
  const bioFa = String(profile.bio_fa || fallbackProfile.bio_fa || '').replace(/\\n/g, ' ');
  const nowEn = profile.now_status_en || fallbackProfile.now_status_en || '';
  const activeTheme = SITE_CONFIG.themes.includes(profile.active_theme)
    ? profile.active_theme
    : SITE_CONFIG.defaultTheme;
  const fallbackLanguages =
    Array.isArray(SITE_CONFIG.fallbackLanguages) && SITE_CONFIG.fallbackLanguages.length
      ? SITE_CONFIG.fallbackLanguages
      : DEFAULT_LLMS_LANGUAGES;
  const resolvedLanguages = Array.isArray(languages) && languages.length ? languages : fallbackLanguages;

  const lines = [
    `# ${nameEn} (${nameFa})`,
    '',
    `> ${headlineEn} | ${headlineFa}`,
    '',
    `## Overview`,
    bioEn,
    '',
    `Persian Bio: ${bioFa}`,
    ...(nowEn ? ['', `Current Status: ${nowEn}`] : []),
    '',
    `## Canonical URLs & Capabilities`,
    `- [Persian Portfolio (RTL)](${origin}/fa/)`,
    `- [English Portfolio (LTR)](${origin}/en/)`,
    `- [XML Sitemap](${origin}/sitemap.xml) | [OG Card SVG](${origin}/og-card.svg)`,
    `- Edge SSR & Themes: Bilingual FA (RTL) / EN (LTR) with JSON-LD (\`Person\`, \`ProfilePage\`, \`VideoGame\`, \`SoftwareSourceCode\`) and 4 pixel-art themes (${SITE_CONFIG.themes.join(', ')}; active: \`${activeTheme}\`).`,
    '',
    `## Spoken Languages`
  ];

  for (const langItem of resolvedLanguages) {
    const code = String(langItem.code || '').trim().toUpperCase();
    const pct = Number.isFinite(Number(langItem.proficiency))
      ? Math.max(0, Math.min(100, Math.round(Number(langItem.proficiency))))
      : 100;
    const langNameEn = langItem.name_en || langItem.name_fa || code;
    const levelEn = langItem.level_en || langItem.level_fa || '';
    lines.push(`- ${langNameEn}${code ? ` (\`${code}\`)` : ''}: ${levelEn} (${pct}%)`);
  }

  lines.push('', `## Experience & Skills`);

  for (const item of resume) {
    const periodPart = item.period_label ? ` (${item.period_label})` : '';
    const detailText = item.body_en || item.subtitle_en || item.body_fa || item.subtitle_fa || '';
    lines.push(
      `- [${item.section_type}] **${item.title_en || item.title_fa}**${periodPart}: ${detailText}`
    );
  }

  lines.push('', `## Active Projects`);
  for (const p of projects) {
    const stack = (p.tech_stack_list || []).join(', ');
    const repoPart = p.repo_url ? ` [Source Code](${p.repo_url})` : '';
    const livePart = p.live_url ? ` [Live Demo](${p.live_url})` : '';
    const slug = encodeURIComponent(p.slug || '');
    lines.push(
      `- [${p.title_en || p.title_fa}](${origin}/en/projects/${slug}): ${p.summary_en || p.summary_fa || ''} [Stack: ${stack}]${repoPart}${livePart}`
    );
  }

  lines.push(
    '',
    `## Interactive Arcade: Bug Ninja`,
    `- Game: ${SITE_CONFIG.gameTitle.en} (${SITE_CONFIG.gameTitle.fa})`,
    `- Gameplay: 60fps HTML5 Canvas 2D arcade mini-game (launched from the menu or the home jumping pixel bugs teaser) where players slash escaped bugs (red bug, warning, glitch zap for +10 pts) while avoiding healthy code (Python, PHP, \`</>\`, Django), with keyboard/touch/pointer controls and 1-tap mute & pause HUD.`,
    `- Full Leaderboard: Top 10 rankings plus paginated \`#11+\` challengers (\`/api/scores\`), personal rank spotlight, and score sharing.`,
    `- Play & Leaderboard: [English Arcade](${origin}/en/#game) | [نسخه فارسی](${origin}/fa/#game)`
  );

  lines.push('', `## Direct Links`);
  for (const l of links) {
    if (!l.url) continue;
    lines.push(`- [${l.label_en || l.label_fa || l.platform || 'Link'}](${l.url})`);
  }

  return lines.join('\n') + '\n';
}
