# Project Rules: Bilingual Pixel-Art Resume & Packet Hero

This repository is an open-source, ultra-lightweight bilingual (`fa` RTL / `en` LTR) developer portfolio and **Packet Hero** arcade mini-game running on **Cloudflare Workers + D1 + KV**.

## 1. Architecture & Open-Source Hygiene
- **No Frameworks**: Use Vanilla JS (ES Modules), native CSS Grid/Flexbox with logical properties (`margin-inline`, `padding-inline`), and HTML5 Canvas 2D. Never introduce React, Vue, Tailwind build pipelines, or Phaser.
- **Zero External Blocking Assets**: Do not depend on external CDNs (no Google Fonts blocking links, no external icon libraries). Keep total client assets strictly under **500KB gzipped** (target < 100KB).
- **Open-Source Config Separation**: Personal profile defaults live in `site.config.js` and `scripts/setup.mjs`. Never commit real secrets, `.dev.vars`, `wrangler.toml` with live IDs, or hardcoded admin paths. Provide `wrangler.toml.example` and `.dev.vars.example`.

## 2. Security & Cloudflare Free-Tier Discipline
- **Private Admin Isolation**: Admin HTML/JS/CSS MUST NEVER be placed inside `public/`. Serve the admin bundle solely from `src/admin-ui/` behind exact `env.ADMIN_SECRET_PATH` matching with `X-Robots-Tag: noindex, nofollow`, strict CSP, and CSRF `Origin` checks.
- **Authentication**: Two-stage auth using Web Crypto API (`PBKDF2-SHA256` with constant-time compare) + RFC 6238 `HMAC-SHA1` TOTP (±1 time step, replay-protected) -> signed `HttpOnly`, `Secure`, `SameSite=Strict` JWT cookie.
- **KV Write Budget Protection**: Never write/delete KV on high-frequency public traffic (score submissions, visits, public rate limits). Use KV only for low-write content caches (`resume`, `projects`, `links`, `profile`) and admin login lockouts. Use D1 indexed queries + Cache API (`caches.default`) for leaderboard reads, and native `[[ratelimits]]` bindings for rate limiting.
- **Game Anti-Tamper**: Require a short-lived HMAC-signed `game_token` from `POST /api/game/start` (with single-use `nonce` and `started_at`) before accepting `POST /api/scores`. Validate score bounds server-side.
- **SQL Safety**: Every D1 query must use `.bind(...)` prepared statements.

## 3. SEO & Bilingual Parity
- **Edge SSR First**: Render complete semantic HTML (`<h1>`, `<article>`, JSON-LD `Person` / `ProfilePage` / `SoftwareSourceCode`, Open Graph, `hreflang`, `canonical`) at the Worker edge for `/fa/`, `/en/`, `/fa/projects/:slug`, and `/en/projects/:slug`.
- **Discovery Endpoints**: Serve dynamic `/robots.txt` (never listing `ADMIN_SECRET_PATH`), `/sitemap.xml` (with `xhtml:link` alternates), `/llms.txt`, and `/og-card.svg`.
- **Strict RTL/LTR Symmetry**: Every visible UI string must exist in both `public/i18n/fa.json` and `public/i18n/en.json` and in bilingual D1 columns (`_fa`, `_en`).

## 4. Pixel-Art Visual & Game Standards
- **Consistent Pixel Aesthetic**: Use crisp pixel-stepped borders, `image-rendering: pixelated`, monospace/bitmap accents, and stepped shadows across every page (Home, Resume, Projects, Connect, Game, Admin). Avoid generic rounded SaaS cards or blurry gradients.
- **Decoupled 60fps Game Loop**: Keep Packet Hero simulation decoupled from rendering; pre-render 16x16 pixel matrices to offscreen canvases once at startup; clamp `dt <= 0.05`; reuse object arrays where practical; support keyboard (`ArrowLeft`/`ArrowRight`/`A`/`D`), pointer drag, and mobile touch buttons.

## 5. Verification Before Completion
- Run `node --test` for unit tests (crypto, TOTP, JWT, game validation, SSR/SEO helpers).
- Run `npm run check:bundle` to confirm client assets stay well below 500KB gzipped.
- Verify live rendering and responsiveness across `320px`, `768px`, and `1024px` viewports in both `fa` (RTL) and `en` (LTR), plus interactive Packet Hero gameplay and admin auth flows.
