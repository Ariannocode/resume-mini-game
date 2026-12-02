import test from 'node:test';
import assert from 'node:assert/strict';
import { SITE_CONFIG } from '../site.config.js';
import { sanitizeUrl } from '../src/config/security.js';
import { matchesAdminSecretPath } from '../src/routes/admin.js';
import { issueGameToken, sanitizePlayerName, validateScoreSubmission, verifyGameToken } from '../src/routes/game.js';
import { renderLlmsTxt } from '../src/seo/llms.js';
import { renderOgCardSvg } from '../src/seo/og-image.js';
import { renderRobotsTxt, renderSitemapXml } from '../src/seo/sitemap.js';
import { renderPortfolioHtml } from '../src/seo/ssr.js';

const sampleData = {
  profile: SITE_CONFIG.fallbackProfile,
  resume: [
    {
      id: 1,
      section_type: 'experience',
      title_fa: 'مهندس سیستم',
      title_en: 'Systems Engineer',
      subtitle_fa: 'تست',
      subtitle_en: 'Test',
      body_fa: 'توضیح',
      body_en: 'Description',
      period_label: '2025'
    }
  ],
  projects: [
    {
      id: 1,
      slug: 'packet-hero',
      title_fa: 'پکت هیرو',
      title_en: 'Packet Hero',
      summary_fa: 'خلاصه',
      summary_en: 'Summary',
      description_fa: 'توضیح کامل',
      description_en: 'Full description',
      tech_stack_list: ['Workers', 'D1'],
      repo_url: 'https://github.com/Ariannocode/resume-mini-game',
      live_url: ''
    }
  ],
  links: [
    { platform: 'github', label_fa: 'گیت‌هاب', label_en: 'GitHub', url: 'https://github.com/Ariannocode', icon_key: 'github' },
    { platform: 'email', label_fa: 'ایمیل', label_en: 'Email', url: 'mailto:hello@example.com', icon_key: 'email' }
  ]
};

test('Game token issuance and anti-tamper validation', async () => {
  const secret = 'game-secret-test-key';
  const token = await issueGameToken(secret);

  const tooFast = await verifyGameToken(token, secret, Date.now() + 200);
  assert.equal(tooFast.ok, false);

  const valid = await verifyGameToken(token, secret, Date.now() + 15000);
  assert.equal(valid.ok, true);

  assert.equal(validateScoreSubmission({ score: 150, wave: 2, threatsBlocked: 10, maxCombo: 4, elapsedSeconds: 15 }), null);
  assert.notEqual(validateScoreSubmission({ score: 99999, wave: 2, threatsBlocked: 10, maxCombo: 4, elapsedSeconds: 15 }), null);
  assert.notEqual(validateScoreSubmission({ score: 13, wave: 1, threatsBlocked: 1, maxCombo: 1, elapsedSeconds: 15 }), null);

  assert.equal(sanitizePlayerName('<script>Arian</script>', false), 'scriptArian/script');
  assert.equal(sanitizePlayerName('Arian', true), 'Anonymous');
});

test('Security helpers: URL sanitization and secret admin path matching', () => {
  assert.equal(sanitizeUrl('javascript:alert(1)', true), '');
  assert.equal(sanitizeUrl('https://github.com/Ariannocode'), 'https://github.com/Ariannocode');
  assert.equal(sanitizeUrl('mailto:arian@example.com', true), 'mailto:arian@example.com');

  const env = { ADMIN_SECRET_PATH: 'x-admin-9f2a' };
  assert.equal(matchesAdminSecretPath('/x-admin-9f2a', env), true);
  assert.equal(matchesAdminSecretPath('/x-admin-9f2a/', env), true);
  assert.equal(matchesAdminSecretPath('/admin', env), false);
});

test('Edge SSR & SEO outputs render bilingual hreflang, JSON-LD, sitemap, and llms.txt', () => {
  const htmlFa = renderPortfolioHtml({ origin: 'https://example.workers.dev', lang: 'fa', data: sampleData });
  assert.match(htmlFa, /<html lang="fa" dir="rtl"/);
  assert.match(htmlFa, /rel="canonical" href="https:\/\/example\.workers\.dev\/fa\/"/);
  assert.match(htmlFa, /hreflang="en" href="https:\/\/example\.workers\.dev\/en\/"/);
  assert.match(htmlFa, /application\/ld\+json/);

  const htmlProj = renderPortfolioHtml({
    origin: 'https://example.workers.dev',
    lang: 'en',
    data: sampleData,
    projectSlug: 'packet-hero'
  });
  assert.match(htmlProj, /SoftwareSourceCode/);
  assert.match(htmlProj, /Packet Hero/);

  const robots = renderRobotsTxt('https://example.workers.dev');
  assert.match(robots, /Sitemap: https:\/\/example\.workers\.dev\/sitemap\.xml/);
  assert.doesNotMatch(robots, /x-admin/);

  const sitemap = renderSitemapXml('https://example.workers.dev', sampleData.projects);
  assert.match(sitemap, /\/en\/projects\/packet-hero/);
  assert.match(sitemap, /xhtml:link rel="alternate" hreflang="fa"/);

  const llms = renderLlmsTxt('https://example.workers.dev', sampleData);
  assert.match(llms, /Packet Hero/);

  const svg = renderOgCardSvg(sampleData.profile, 'en');
  assert.match(svg, /<svg/);
  assert.match(svg, /PACKET HERO/);
});
