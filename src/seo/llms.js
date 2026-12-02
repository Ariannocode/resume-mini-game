export function renderLlmsTxt(origin, data) {
  const { profile, resume, projects, links } = data;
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
    `## Experience & Skills`
  ];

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

  lines.push('', `## Direct Links`);
  for (const l of links) {
    lines.push(`- [${l.label_en}](${l.url})`);
  }

  return lines.join('\n') + '\n';
}
