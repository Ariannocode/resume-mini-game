export function renderRobotsTxt(origin) {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    '# AI Search Crawlers',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    ''
  ].join('\n');
}

export function renderSitemapXml(origin, projects = []) {
  const staticPaths = [
    { fa: `${origin}/fa/`, en: `${origin}/en/`, priority: '1.0', changefreq: 'weekly' }
  ];

  const projectPaths = projects.map((p) => ({
    fa: `${origin}/fa/projects/${encodeURIComponent(p.slug)}`,
    en: `${origin}/en/projects/${encodeURIComponent(p.slug)}`,
    priority: '0.8',
    changefreq: 'monthly'
  }));

  const entries = [...staticPaths, ...projectPaths];
  const urlNodes = [];

  for (const item of entries) {
    for (const loc of [item.fa, item.en]) {
      urlNodes.push(
        `  <url>\n` +
          `    <loc>${xmlEscape(loc)}</loc>\n` +
          `    <xhtml:link rel="alternate" hreflang="fa" href="${xmlEscape(item.fa)}" />\n` +
          `    <xhtml:link rel="alternate" hreflang="en" href="${xmlEscape(item.en)}" />\n` +
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(item.fa)}" />\n` +
          `    <changefreq>${item.changefreq}</changefreq>\n` +
          `    <priority>${item.priority}</priority>\n` +
          `  </url>`
      );
    }
  }

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
    `        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${urlNodes.join('\n')}\n` +
    `</urlset>\n`
  );
}

function xmlEscape(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
