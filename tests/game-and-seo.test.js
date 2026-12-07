import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SITE_CONFIG, THEME_PALETTES } from '../site.config.js';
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
  ],
  languages: [
    {
      id: 1,
      code: 'fa',
      name_fa: 'فارسی',
      name_en: 'Persian (Farsi)',
      level_fa: 'زبان مادری',
      level_en: 'Native',
      proficiency: 100,
      sort_order: 1
    },
    {
      id: 2,
      code: 'en',
      name_fa: 'انگلیسی',
      name_en: 'English',
      level_fa: 'مسلط (C1)',
      level_en: 'Fluent (C1)',
      proficiency: 85,
      sort_order: 2
    },
    {
      id: 3,
      code: 'de',
      name_fa: 'آلمانی',
      name_en: 'German',
      level_fa: 'متوسط (B1)',
      level_en: 'Intermediate (B1)',
      proficiency: 60,
      sort_order: 3
    }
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
  const topScores = Array.from({ length: 10 }, (_, idx) => ({
    player_name: `TopPlayer${idx + 1}`,
    score: 500 - idx * 20,
    wave_reached: 4
  }));
  const afterTopScores = Array.from({ length: 3 }, (_, idx) => ({
    player_name: `Challenger${idx + 11}`,
    score: 250 - idx * 10,
    wave_reached: 2
  }));

  const htmlFa = renderPortfolioHtml({
    origin: 'https://example.workers.dev',
    lang: 'fa',
    data: sampleData,
    topScores,
    afterTopScores,
    totalScores: 28
  });
  assert.match(htmlFa, /<html lang="fa" dir="rtl"/);
  assert.match(htmlFa, /rel="canonical" href="https:\/\/example\.workers\.dev\/fa\/"/);
  assert.match(htmlFa, /hreflang="en" href="https:\/\/example\.workers\.dev\/en\/"/);
  assert.match(htmlFa, /application\/ld\+json/);
  assert.match(htmlFa, /"knowsLanguage":\[/);
  assert.match(htmlFa, /"alternateName":"fa"/);
  assert.match(htmlFa, /"VideoGame"/);
  assert.match(htmlFa, /about-languages-card/);
  assert.match(htmlFa, /class="lang-grid"/);
  assert.match(htmlFa, /class="lang-meter-fill" style="width:60%"/);
  assert.match(htmlFa, /آلمانی/);
  assert.match(htmlFa, /id="home-bug-stage"/);
  assert.match(htmlFa, /id="home-bug-canvas"/);
  assert.match(htmlFa, /bug-teaser-hint[^>]*data-view="game"/);
  assert.match(htmlFa, /id="player-rank-banner"/);
  assert.match(htmlFa, /id="btn-share-score"/);
  assert.match(htmlFa, /id="leaderboard-after-section"/);
  assert.match(htmlFa, /id="btn-toggle-after-top"/);
  assert.match(htmlFa, /id="leaderboard-after-list" start="11"/);
  assert.match(htmlFa, /Challenger11/);
  assert.match(htmlFa, /id="btn-load-more-scores" class="pixel-btn btn-mini lb-load-more"/);
  assert.match(htmlFa, /id="btn-mute-sfx"/);
  assert.match(htmlFa, /id="btn-pause-game"[^>]*disabled/);

  const htmlEn = renderPortfolioHtml({
    origin: 'https://example.workers.dev',
    lang: 'en',
    data: { ...sampleData, languages: undefined }
  });
  assert.match(htmlEn, /<html lang="en" dir="ltr"/);
  assert.match(htmlEn, /about-languages-card/);
  assert.match(htmlEn, /Persian \(Farsi\)/);
  assert.match(htmlEn, /"knowsLanguage":\[/);
  assert.match(htmlEn, /id="home-bug-stage"/);
  assert.match(htmlEn, /id="btn-mute-sfx"/);
  assert.match(htmlEn, /id="btn-pause-game"[^>]*disabled/);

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
  assert.match(llms, /## Spoken Languages/);
  assert.match(llms, /Persian \(Farsi\) \(`FA`\): Native \(100%\)/);
  assert.match(llms, /German \(`DE`\): Intermediate \(B1\) \(60%\)/);
  assert.match(llms, /## Interactive Arcade: Bug Ninja/);

  const svg = renderOgCardSvg(sampleData.profile, 'en');
  assert.match(svg, /<svg/);
  assert.match(svg, /BUG NINJA/);
});

test('All 4 themes render matching SSR data-theme, theme-color, and OG card palettes with safe fallback', () => {
  for (const themeKey of ['cyber', 'amber', 'handheld', 'sakura']) {
    const pal = THEME_PALETTES[themeKey];
    const themedData = {
      ...sampleData,
      profile: { ...sampleData.profile, active_theme: themeKey }
    };

    const html = renderPortfolioHtml({
      origin: 'https://example.workers.dev',
      lang: 'en',
      data: themedData
    });
    assert.match(html, new RegExp(`<html lang="en" dir="ltr" data-theme="${themeKey}">`));
    assert.match(html, new RegExp(`<meta name="theme-color" content="${pal.bg}" />`));

    const ogSvg = renderOgCardSvg(themedData.profile, 'en');
    assert.match(ogSvg, new RegExp(`fill="${pal.bg}"`));
    assert.match(ogSvg, new RegExp(`stroke="${pal.primary}"`));
    assert.match(ogSvg, new RegExp(`fill="${pal.secondary}"`));
    assert.match(ogSvg, new RegExp(`stroke="${pal.danger}"`));
  }

  // Invalid theme safely falls back to cyber
  const invalidData = {
    ...sampleData,
    profile: { ...sampleData.profile, active_theme: 'retro-unknown' }
  };
  const fallbackHtml = renderPortfolioHtml({
    origin: 'https://example.workers.dev',
    lang: 'fa',
    data: invalidData
  });
  assert.match(fallbackHtml, /<html lang="fa" dir="rtl" data-theme="cyber">/);
  assert.match(fallbackHtml, new RegExp(`<meta name="theme-color" content="${THEME_PALETTES.cyber.bg}" />`));

  const fallbackOg = renderOgCardSvg(invalidData.profile, 'fa');
  assert.match(fallbackOg, new RegExp(`fill="${THEME_PALETTES.cyber.bg}"`));
  assert.match(fallbackOg, new RegExp(`stroke="${THEME_PALETTES.cyber.primary}"`));
});

test('i18n dictionaries maintain strict EN/FA key parity including HUD and share keys', () => {
  const enJson = JSON.parse(readFileSync(new URL('../public/i18n/en.json', import.meta.url), 'utf8'));
  const faJson = JSON.parse(readFileSync(new URL('../public/i18n/fa.json', import.meta.url), 'utf8'));

  const enKeys = Object.keys(enJson).sort();
  const faKeys = Object.keys(faJson).sort();
  assert.deepEqual(enKeys, faKeys);

  for (const requiredKey of ['muteLabel', 'unmuteLabel', 'pauseLabel', 'resumeLabel', 'shareTitle']) {
    assert.ok(requiredKey in enJson, `Missing ${requiredKey} in en.json`);
    assert.ok(requiredKey in faJson, `Missing ${requiredKey} in fa.json`);
  }

  for (const key of enKeys) {
    assert.equal(typeof enJson[key], 'string');
    assert.equal(typeof faJson[key], 'string');
    if (key !== 'titleHome') {
      assert.ok(enJson[key].trim().length > 0, `Empty EN string for ${key}`);
      assert.ok(faJson[key].trim().length > 0, `Empty FA string for ${key}`);
    }
  }
});
