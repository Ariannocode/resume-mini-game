# Packet Hero // Bilingual Pixel-Art Developer Portfolio

An ultra-lightweight (**< 50KB gzipped**), SEO-ready, bilingual (**Persian RTL / English LTR**) developer resume website featuring **Packet Hero**, a 60fps HTML5 Canvas pixel-art arcade game, Edge SSR on **Cloudflare Workers**, **Cloudflare D1**, and a hidden **PBKDF2 + RFC 6238 TOTP** admin console.

## Features

- **Edge SSR + Full SEO & AI Search Readiness**: Server-rendered `/fa/` and `/en/` pages, `/fa/projects/:slug`, `/en/projects/:slug`, reciprocal `hreflang`, `JSON-LD` (`Person`, `ProfilePage`, `SoftwareSourceCode`), dynamic `/sitemap.xml`, `/robots.txt`, `/llms.txt`, and dynamic `/og-card.svg`.
- **Packet Hero (Server Guard) Mini-Game**: Crisp 16×16 pixel sprites pre-rendered onto offscreen canvases, touch-drag + on-screen buttons + keyboard controls, auto-fire bolts, `SQLi` / `DDoS` / `Zero-Day` enemies, healthy `200 OK` / `PR Merged` packets, `☕ Coffee` overclock power-ups, and **FRIDAY DEPLOY** boss waves.
- **Anti-Tamper Leaderboard**: HMAC-signed single-use game session tokens + D1-backed nonces (preserving KV's 1,000 writes/day free-tier budget).
- **Hidden Admin Panel**: Never stored in `public/`. Served strictly behind `ADMIN_SECRET_PATH` with Web Crypto `PBKDF2-SHA256`, `RFC 6238` TOTP, `HttpOnly` JWT cookies, CSRF origin verification, native `[[ratelimits]]`, and `audit_logs`.
- **3 Pixel Themes + Clean Print CV**: Switch between `Cyber Rack`, `Retro GameBoy`, and `Paper CRT`, press `Ctrl+K` for quick navigation, and print/save a clean 1-page PDF resume.

## Quick Start (5 Minutes)

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure Wrangler**:
   Copy `wrangler.toml.example` to `wrangler.toml` and fill in your Cloudflare `database_id` and `kv_namespace` ID (`npx wrangler d1 create packet-hero-db` & `npx wrangler kv namespace create CONTENT_KV`).
3. **Run local migrations & seed**:
   ```bash
   npm run db:migrate:local
   npm run db:seed:local
   ```
4. **Generate Admin Password + TOTP Secret**:
   ```bash
   npm run setup
   npx wrangler d1 execute DB --local --file=./migrations/9999_local_admin.sql
   ```
   Scan or import the printed `otpauth://` URI into Google Authenticator, Aegis, or 1Password.
5. **Start local dev server**:
   ```bash
   npm run dev
   ```
6. **Verify tests & bundle size**:
   ```bash
   npm test
   npm run check:bundle
   ```

## Production Deployment (`*.workers.dev`)

```bash
npx wrangler secret put ADMIN_SECRET_PATH
npx wrangler secret put JWT_SECRET
npx wrangler secret put GAME_TOKEN_SECRET
npx wrangler secret put VISIT_SALT
npm run db:migrate:remote
npm run db:seed:remote
npx wrangler d1 execute DB --remote --file=./migrations/9999_local_admin.sql
npm run deploy
```

## License

MIT License — fork, customize `site.config.js`, and make it yours!
