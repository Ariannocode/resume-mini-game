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
  const fallbackLanguages =
    Array.isArray(SITE_CONFIG.fallbackLanguages) && SITE_CONFIG.fallbackLanguages.length
      ? SITE_CONFIG.fallbackLanguages
      : DEFAULT_LLMS_LANGUAGES;
  const resolvedLanguages = Array.isArray(languages) && languages.length ? languages : fallbackLanguages;

  const lines = [
    `# ${profile.display_name_en} (${profile.display_name_fa})`,
    '',
    `> ${profile.headline_en} | ${profile.headline_fa}`,
    '',
    `## Overview`,
    profile.bio_en,
    '',
    `Persian Bio: ${profile.bio_fa}`,
    '',
    `## Canonical URLs`,
    `- [Persian Portfolio (RTL)](${origin}/fa/)`,
    `- [English Portfolio (LTR)](${origin}/en/)`,
    '',
    `## Spoken Languages`
  ];

  for (const langItem of resolvedLanguages) {
    const code = String(langItem.code || '').trim().toUpperCase();
    const pct = Number.isFinite(Number(langItem.proficiency))
      ? Math.max(0, Math.min(100, Math.round(Number(langItem.proficiency))))
      : 100;
    const nameEn = langItem.name_en || langItem.name_fa || code;
    const levelEn = langItem.level_en || langItem.level_fa || '';
    lines.push(`- ${nameEn}${code ? ` (\`${code}\`)` : ''}: ${levelEn} (${pct}%)`);
  }

  lines.push('', `## Experience & Skills`);

  for (const item of resume) {
    lines.push(
      `- [${item.section_type}] **${item.title_en}** (${item.period_label || ''}): ${item.body_en || item.subtitle_en || ''}`
    );
  }

  lines.push('', `## Active Projects`);
  for (const p of projects) {
    const stack = (p.tech_stack_list || []).join(', ');
    const repoPart = p.repo_url ? ` [Source Code](${p.repo_url})` : '';
    lines.push(
      `- [${p.title_en}](${origin}/en/projects/${p.slug}): ${p.summary_en} [Stack: ${stack}]${repoPart}`
    );
  }

  lines.push(
    '',
    `## Interactive Arcade: Bug Ninja`,
    `- Game: ${SITE_CONFIG.gameTitle.en} (${SITE_CONFIG.gameTitle.fa})`,
    `- Gameplay: 60fps HTML5 Canvas 2D arcade mini-game where visitors slash escaped software bugs (+10 pts) while avoiding healthy code (Python, PHP, \`</>\`, Django).`,
    `- Play & Leaderboard: [English Arcade](${origin}/en/#game) | [نسخه فارسی](${origin}/fa/#game)`
  );

  lines.push('', `## Direct Links`);
  for (const l of links) {
    lines.push(`- [${l.label_en}](${l.url})`);
  }

  return lines.join('\n') + '\n';
}
