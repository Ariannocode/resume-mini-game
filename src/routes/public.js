import { checkRateLimit, getClientIp, getDeviceType, jsonResponse } from '../config/security.js';
import { sha256Hex } from '../auth/crypto.js';
import { getPortfolioData } from '../data/store.js';

export async function handlePublicApi(request, env, pathname) {
  if (request.method === 'GET') {
    if (
      pathname === '/api/profile' ||
      pathname === '/api/resume' ||
      pathname === '/api/projects' ||
      pathname === '/api/links' ||
      pathname === '/api/languages'
    ) {
      const data = await getPortfolioData(env);
      const cacheHeaders = { 'Cache-Control': 'public, max-age=60' };
      if (pathname === '/api/profile') {
        return jsonResponse({ profile: data.profile }, 200, cacheHeaders);
      }
      if (pathname === '/api/resume') {
        return jsonResponse({ resume: data.resume }, 200, cacheHeaders);
      }
      if (pathname === '/api/projects') {
        return jsonResponse({ projects: data.projects }, 200, cacheHeaders);
      }
      if (pathname === '/api/links') {
        return jsonResponse({ links: data.links }, 200, cacheHeaders);
      }
      if (pathname === '/api/languages') {
        return jsonResponse({ languages: data.languages }, 200, cacheHeaders);
      }
    }
  }

  if (request.method === 'POST' && pathname === '/api/visits') {
    const ip = getClientIp(request);
    const rl = await checkRateLimit(env.RL_PUBLIC, `visit:${ip}`);
    if (!rl.success) {
      return jsonResponse({ ok: false, error: 'Too many requests' }, 429);
    }

    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const path = String(body.path || '/').slice(0, 120);
    const lang = body.lang === 'en' ? 'en' : 'fa';
    const ua = request.headers.get('User-Agent') || '';
    const country = request.cf?.country || 'XX';
    const device = getDeviceType(ua);
    const dayBucket = new Date().toISOString().slice(0, 10);
    const salt = env.VISIT_SALT || 'default-visit-salt';
    const visitorHash = await sha256Hex(`${ip}|${ua}|${dayBucket}|${salt}`);

    if (env.DB) {
      try {
        await env.DB.prepare(
          'INSERT INTO visits (path, lang, country_code, device_type, visitor_hash) VALUES (?, ?, ?, ?, ?)'
        )
          .bind(path, lang, country, device, visitorHash)
          .run();
      } catch {
        // Non-fatal telemetry failure
      }
    }

    return jsonResponse({ ok: true }, 201);
  }

  return null;
}
