import { SITE_CONFIG } from '../site.config.js';
import { jsonResponse, publicSecurityHeaders } from './config/security.js';
import { getLeaderboardPage, getPortfolioData } from './data/store.js';
import { handleAdminRoutes } from './routes/admin.js';
import { handleGameApi } from './routes/game.js';
import { handlePublicApi } from './routes/public.js';
import { renderLlmsTxt } from './seo/llms.js';
import { renderOgCardSvg } from './seo/og-image.js';
import { renderRobotsTxt, renderSitemapXml } from './seo/sitemap.js';
import { renderPortfolioHtml } from './seo/ssr.js';

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const pathname = url.pathname;
      const origin = env.SITE_ORIGIN || url.origin;

      // 1. Admin UI Gate & Admin APIs (strictly guarded)
      const adminRes = await handleAdminRoutes(request, env, pathname);
      if (adminRes) return adminRes;

      // 2. Public & Game APIs
      if (pathname.startsWith('/api/')) {
        const gameRes = await handleGameApi(request, env, pathname);
        if (gameRes) return gameRes;

        const pubRes = await handlePublicApi(request, env, pathname);
        if (pubRes) return pubRes;

        return jsonResponse({ error: 'API route not found' }, 404);
      }

      // 3. SEO & AI Discovery Endpoints
      if (request.method === 'GET' && pathname === '/robots.txt') {
        return new Response(renderRobotsTxt(origin), {
          headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
        });
      }

      if (request.method === 'GET' && pathname === '/sitemap.xml') {
        const data = await getPortfolioData(env);
        return new Response(renderSitemapXml(origin, data.projects), {
          headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=1800' }
        });
      }

      if (request.method === 'GET' && pathname === '/llms.txt') {
        const data = await getPortfolioData(env);
        return new Response(renderLlmsTxt(origin, data), {
          headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=1800' }
        });
      }

      if (request.method === 'GET' && pathname === '/og-card.svg') {
        const data = await getPortfolioData(env);
        const lang = url.searchParams.get('lang') === 'fa' ? 'fa' : 'en';
        return new Response(renderOgCardSvg(data.profile, lang), {
          headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
        });
      }

      // 4. Static Assets (/css/*, /js/*, /i18n/*, /fonts/*, /favicon.svg)
      if (
        request.method === 'GET' &&
        (pathname.startsWith('/css/') ||
          pathname.startsWith('/js/') ||
          pathname.startsWith('/i18n/') ||
          pathname.startsWith('/fonts/') ||
          pathname === '/favicon.svg')
      ) {
        if (env.ASSETS) {
          const assetRes = await env.ASSETS.fetch(request);
          if (assetRes.status !== 404) return assetRes;
        }
      }

      // 5. Edge SSR Pages (/, /fa/, /en/, /fa/projects/:slug, /en/projects/:slug)
      if (request.method === 'GET') {
        const projectMatch = pathname.match(/^\/(fa|en)\/projects\/([^/]+)\/?$/);
        if (projectMatch) {
          const [, lang, rawSlug] = projectMatch;
          let slug;
          try {
            slug = decodeURIComponent(rawSlug);
          } catch {
            return new Response('400 Bad Request', {
              status: 400,
              headers: { 'Content-Type': 'text/plain; charset=utf-8', ...publicSecurityHeaders() }
            });
          }
          const data = await getPortfolioData(env);
          const exists = data.projects.some((p) => p.slug === slug);
          const html = renderPortfolioHtml({
            origin,
            lang,
            data,
            projectSlug: slug
          });
          return new Response(html, {
            status: exists ? 200 : 404,
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'Cache-Control': 'public, max-age=0, must-revalidate',
              ...publicSecurityHeaders()
            }
          });
        }

        if (pathname === '/' || pathname === '/fa' || pathname === '/fa/' || pathname === '/en' || pathname === '/en/') {
          const lang =
            pathname.startsWith('/en')
              ? 'en'
              : pathname.startsWith('/fa')
                ? 'fa'
                : env.DEFAULT_LANG || SITE_CONFIG.defaultLang;
          const [data, leaderboardPage] = await Promise.all([
            getPortfolioData(env),
            getLeaderboardPage(env, SITE_CONFIG.gameId, { limit: 25, offset: 0 })
          ]);
          const html = renderPortfolioHtml({
            origin,
            lang,
            data,
            topScores: leaderboardPage.scores.slice(0, 10),
            afterTopScores: leaderboardPage.scores.slice(10, 25),
            totalScores: leaderboardPage.total
          });
          return new Response(html, {
            status: 200,
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'Cache-Control': 'public, max-age=0, must-revalidate',
              ...publicSecurityHeaders()
            }
          });
        }
      }

      return new Response('404 Not Found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', ...publicSecurityHeaders() }
      });
    } catch {
      return jsonResponse({ error: 'Internal server error' }, 500);
    }
  }
};
