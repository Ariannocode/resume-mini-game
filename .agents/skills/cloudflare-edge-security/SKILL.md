---
name: cloudflare-edge-security
description: >-
  Guides Cloudflare Workers Edge SSR, bilingual SEO, Web Crypto PBKDF2/TOTP/JWT
  authentication, D1 prepared queries, and free-tier rate limiting. Use when
  implementing Worker routes, database migrations, auth, or SEO endpoints.
---

# Cloudflare Edge, SEO & Security Skill

## 1. Free-Tier Storage Strategy
- **D1 (`env.DB`)**: Use parameterized `.prepare(...).bind(...)` for every query. Create composite indexes on hot sort/filter paths (`scores(game_id, score DESC)`, `visits(visited_at, path, lang)`).
- **KV (`env.CONTENT_KV`)**: Store only low-write caches (`profile`, `resume`, `projects`, `links`) and small single-use nonces/lockout counters if needed. Never invalidate KV on every public score submission.
- **Rate Limits (`env.RL_PUBLIC`, `env.RL_AUTH`)**: Use Cloudflare native `ratelimits` binding (`await env.RL_PUBLIC.limit({ key: ip })`), falling back gracefully in local unit tests when binding is absent.

## 2. Two-Stage Hidden Admin Auth
1. Gate all admin HTML/API routes behind `env.ADMIN_SECRET_PATH` using constant-time string comparison; return generic `404` on mismatch.
2. Stage 1 (`POST /api/admin/login`): Verify PBKDF2-SHA256 hash -> return signed 5-minute `challengeToken`.
3. Stage 2 (`POST /api/admin/verify-totp`): Verify RFC 6238 6-digit TOTP (HMAC-SHA1, 30s step, ±1 window) -> prevent step replay -> issue `HttpOnly; Secure; SameSite=Strict` session JWT cookie.
4. Every admin write logs to `audit_logs` and purges affected `CONTENT_KV` keys.

## 3. Edge SSR & SEO Contract
- Render `/fa/` and `/en/` (plus `/fa/projects/:slug` and `/en/projects/:slug`) directly at the Worker edge with full semantic HTML.
- Include self-referencing `<link rel="canonical">`, reciprocal `<link rel="alternate" hreflang="fa|en|x-default">`, Open Graph tags, and JSON-LD (`Person`, `ProfilePage`, `SoftwareSourceCode`).
- Expose `/robots.txt`, `/sitemap.xml`, `/llms.txt`, and `/og-card.svg`.
