<div align="center">

# 👾 Bug Ninja // 6-Screen Pixel-Art Developer Portfolio

**An ultra-lightweight (`13.28 KB` gzipped), zero-framework, 6-screen dark pixel-art developer resume & Fruit-Ninja-style HTML5 Canvas arcade running at the edge on Cloudflare Workers, D1 & KV.**

[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1%20%2B%20KV-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Client Bundle](https://img.shields.io/badge/Client%20Bundle-13.28%20KB%20gzipped-68F2A5?style=for-the-badge)](./scripts/check-bundle.mjs)
[![Zero Frameworks](https://img.shields.io/badge/Dependencies-0%20Runtime%20Deps-76E4F7?style=for-the-badge)](#-architecture)
[![Tests](https://img.shields.io/badge/node%20--test-10%2F10%20passing-22C55E?style=for-the-badge)](#-verification--testing)
[![Bilingual](https://img.shields.io/badge/i18n-FA%20(RTL)%20%2F%20EN%20(LTR)-FCD34D?style=for-the-badge)](#-bilingual-overview-en--fa)
[![Security](https://img.shields.io/badge/Auth-PBKDF2%20%2B%20TOTP%202FA-F05252?style=for-the-badge)](#-6-screen-experience--features)
[![License: MIT](https://img.shields.io/badge/License-MIT-94A3B8?style=for-the-badge)](./LICENSE)

[English](#-bilingual-overview-en--fa) · [فارسی](#-معرفی-دوزبانه-فارسی--انگلیسی) · [6-Screen UI](#-6-screen-experience--features) · [Architecture](#-architecture) · [Controls & API](#-controls--api-reference) · [5-Min Setup](#-5-minute-cloudflare-setup)

</div>

---

## 🌐 Bilingual Overview (EN + FA)

**Bug Ninja Resume** pairs a crisp dark mobile-arcade portfolio (`#0D111A` pixel grid, `#68F2A5` mint, `#76E4F7` cyan, notched `0px` pixel borders) with **Bug Ninja**, a 60fps swipe-to-slice HTML5 Canvas mini-game. Everything is rendered at the Cloudflare edge with full **Persian (`fa` RTL)** and **English (`en` LTR)** parity, `JSON-LD` structured data, `/llms.txt` AI discovery, clean 1-page PDF CV printing, and a hidden **PBKDF2 + TOTP** admin console — all in **`13.28 KB` gzipped** client assets with zero external CDNs.

### معرفی دوزبانه (فارسی / انگلیسی)

پروژه **باگ نینجا (Bug Ninja)** یک رزومه و پورتفولیوی ۶ صفحه‌ای با طراحی پیکسلی تاریک و کاملاً دوزبانه (**فارسی راست‌به‌چپ RTL** و **انگلیسی چپ‌به‌راست LTR**) است که بدون هیچ فریم‌ورک یا وابستگی خارجی روی **Cloudflare Workers + D1 + KV** اجرا می‌شود. صفحات با **Edge SSR** همراه با `JSON-LD`، `hreflang` و `llms.txt` تولید می‌شوند، حجم کل دارایی‌های کلاینت تنها **۱۳.۲۸ کیلوبایت (gzip)** است و شامل بازی آرکید **Bug Ninja** (شکار باگ‌ها با ژست اسلایس لمسی و موس روی بوم کد)، چاپ PDF یک‌صفحه‌ای و پنل ادمین مخفی با احراز هویت دو مرحله‌ای (`PBKDF2 + TOTP`) است.

---

## ✨ 6-Screen Experience & Features

Designed as a centered `560px` mobile-arcade frame (`320px+` responsive) with `0px`-radius notched pixel borders and CSS logical properties (`margin-inline`, `padding-inline`):

1. **🏠 Home (`#view-home`)** — Mint pixel `</>` emblem, developer headline, notched menu stack (`ABOUT ME`, `PROJECTS`, `PLAY A GAME`, `LET'S CONNECT`, `GITHUB REPOSITORY`), and a subtle `EN` / `فا` switcher pill.
2. **🪪 About Me (`#view-about`)** — `48×48` pixel-art developer portrait SVG, bio, **Print / Save PDF CV** (`@media print` renders full `#view-about` + `#view-projects`), plus notched cards for **Skills**, **Experience**, and **Education**.
3. **🗂 Projects (`#view-projects` & `/(fa|en)/projects/:slug`)** — Notched project cards linking to dedicated Edge SSR project detail pages with `SoftwareSourceCode` JSON-LD and `< BACK` navigation.
4. **⚔️ Bug Ninja (`#view-game` — `420×580` Canvas)** — Fruit-Ninja-style code slasher over a faint scrolling code backdrop:
   - **Slice Threats (`+10 pts`)**: Red Pixel Bug, Yellow Warning (`!`), and Zap Glitch — sliced sprites split into two falling halves with red/cyan pixel particle bursts.
   - **Avoid Healthy Files (`-1 ♥`)**: Mint Python snakes, Cyan `php` pills, Mint `</>` code tags, and Django `dj` badges.
   - **Glowing Cyan Slash Blade**: Pointer/touch swipe trail (`touch-action: none`) with Web Audio 8-bit synth SFX, `P` key / tap-to-resume pause, and auto-pause on tab hide or view switch.
5. **🏆 Game Over & Connect (`#game-over-pane` & `#view-connect`)** — On `0` hearts, switches cleanly to `FINAL SCORE`, `ENTER NAME_` + Anonymous toggle, solid mint `SUBMIT SCORE` backed by HMAC `gameToken` + D1 `game_nonces` replay protection (`409` on replay, zero KV writes), and a `01`–`10` leaderboard; plus a `2×2` pixel-icon **Let's Connect** grid (`Email`, `GitHub`, `Instagram`, `Telegram`).
6. **🔐 Hidden Admin Console (`/<ADMIN_SECRET_PATH>`)** — Never placed in `public/`. Served exclusively from `src/admin-ui/template.js` behind constant-time `ADMIN_SECRET_PATH` matching with `X-Robots-Tag: noindex, nofollow`, strict CSP, CSRF `Origin` checks, `PBKDF2-SHA256` + `RFC 6238` TOTP 2FA (atomic `last_totp_step` replay guard), `HttpOnly; Secure; SameSite=Strict` JWT cookies, native `[[ratelimits]]`, and `audit_logs`.

### ⚡ Edge SSR, SEO & AI Search Readiness
- Server-rendered `/`, `/fa/`, `/en/`, `/fa/projects/:slug`, and `/en/projects/:slug` with canonical URLs, reciprocal `hreflang`, Open Graph tags, and escaped `JSON-LD` (`Person`, `ProfilePage`, `SoftwareSourceCode`).
- Dynamic `/robots.txt` (never exposing `ADMIN_SECRET_PATH`), `/sitemap.xml` (with `xhtml:link` alternates), `/llms.txt` (formatted Markdown links for AI/LLM crawlers), and dynamic `/og-card.svg`.

---

## 🏗 Architecture

```mermaid
flowchart LR
    Client["Browser Client\n(13.28 KB gzipped + 6-Screen UI + Bug Ninja Canvas)"]

    subgraph Edge["Cloudflare Worker (src/index.js)"]
        SSR["Edge SSR & SEO\n(/fa/, /en/, /projects/:slug,\n/sitemap.xml, /llms.txt, /og-card.svg)"]
        PublicAPI["Public & Game API\n(/api/profile, /api/visits,\n/api/game/start, /api/scores)"]
        AdminGate["Hidden Admin Gate\n(ADMIN_SECRET_PATH + CSRF +\nPBKDF2 + TOTP + JWT)"]
    end

    subgraph Storage["Cloudflare Storage & Protection"]
        D1[("Cloudflare D1 (DB)\nusers, profiles, resume_items,\nprojects, links, scores,\ngame_nonces, visits, audit_logs")]
        KV[("CONTENT_KV\nLow-write portfolio cache\n& admin login lockouts")]
        RL["Native [[ratelimits]]\nRL_PUBLIC (40/60s)\nRL_AUTH (6/60s)"]
    end

    Client -->|HTTPS| Edge
    SSR --> KV
    SSR --> D1
    PublicAPI --> RL
    PublicAPI --> D1
    AdminGate --> RL
    AdminGate --> D1
    AdminGate -->|Invalidate on edit| KV
```

---

## 🕹 Controls & API Reference

### UI & Game Controls

| Context | Input | Action |
| :--- | :--- | :--- |
| **Navigation** | Menu Buttons / `< BACK` | Switch across `#view-home`, `#view-about`, `#view-projects`, `#view-game`, `#view-connect` (hash-synced) |
| **Language** | `EN` / `فا` Pill | Switch between English (`LTR`) and Persian (`RTL`) Edge SSR routes |
| **Resume** | Print CV Button | Print or save a clean 1-page PDF (`#view-about` + `#view-projects`) |
| **Bug Ninja** | Swipe / Drag (Mouse or Touch) | Draw the cyan slash blade to slice threats (`+10`) and dodge healthy files |
| **Bug Ninja** | `P` Key / Canvas Tap (when paused) | Pause or resume gameplay (also auto-pauses when switching views or hiding tab) |

### Worker Endpoints

| Layer | Method & Path | Purpose |
| :--- | :--- | :--- |
| **SSR / SEO** | `GET /`, `GET /fa/`, `GET /en/` | Edge-rendered 6-screen bilingual portfolio & leaderboard |
| **SSR / SEO** | `GET /(fa\|en)/projects/:slug` | Edge-rendered project detail page with `SoftwareSourceCode` JSON-LD |
| **SEO / AI** | `GET /robots.txt`, `/sitemap.xml`, `/llms.txt`, `/og-card.svg` | Dynamic crawler rules, bilingual sitemap, AI summary, and SVG OG card |
| **Public API** | `GET /api/profile`, `/api/resume`, `/api/projects`, `/api/links` | Cached JSON feeds for portfolio data |
| **Public API** | `POST /api/visits` | Privacy-preserving daily-salted visit counter (`RL_PUBLIC`) |
| **Game API** | `POST /api/game/start` | Issues HMAC-signed single-use `gameToken` (`nonce` + `startedAt`) |
| **Game API** | `GET /api/scores`, `POST /api/scores` | Fetch top 10 scores; verify token, rate plausibility, & D1 nonce (`409` on replay) |
| **Admin Gate** | `GET /<ADMIN_SECRET_PATH>` | Hidden SSR admin console (`404` on `/admin` or mismatched paths) |
| **Admin API** | `POST /api/admin/login`, `/verify-totp`, `/logout` | 2-stage PBKDF2 + TOTP authentication & `HttpOnly` JWT cookie management |
| **Admin API** | `GET /api/admin/bootstrap`, `PUT /profile`, CRUD `/resume`, `/projects`, `/links`, `DELETE /scores/:id` | Authenticated CMS operations + automatic `CONTENT_KV` cache invalidation |

---

## 🚀 5-Minute Cloudflare Setup

### 1. Clone & Install
```bash
git clone https://github.com/Ariannocode/resume-mini-game.git
cd resume-mini-game
npm install
```

### 2. Create Cloudflare D1 & KV Resources
```bash
npx wrangler d1 create packet-hero-db
npx wrangler kv namespace create CONTENT_KV
```
Copy `wrangler.toml.example` to `wrangler.toml`, and paste your `database_id` and KV `id`.
Copy `.dev.vars.example` to `.dev.vars` for local development.

### 3. Customize Your Profile Defaults
Edit [`site.config.js`](./site.config.js) with your default language (`fa` or `en`), repository URL, and fallback bilingual profile metadata.

### 4. Migrate, Seed & Generate Admin 2FA Credentials
```bash
npm run db:migrate:local
npm run db:seed:local
npm run setup
npx wrangler d1 execute DB --local --file=./migrations/9999_local_admin.sql
```
`npm run setup` generates a salted `PBKDF2-SHA256` hash, a random `ADMIN_SECRET_PATH`, and an `otpauth://` TOTP URI for Google Authenticator, Aegis, or 1Password. *(Never commit `migrations/9999_local_admin.sql` or `.dev.vars`.)*

### 5. Run Locally & Deploy to `*.workers.dev`
```bash
# Local dev server
npm run dev

# Production secrets & deploy
npx wrangler secret put ADMIN_SECRET_PATH
npx wrangler secret put JWT_SECRET
npx wrangler secret put GAME_TOKEN_SECRET
npx wrangler secret put VISIT_SALT

npm run db:migrate:remote
npm run db:seed:remote
npx wrangler d1 execute DB --remote --file=./migrations/9999_local_admin.sql
npm run deploy
```

---

## 🧪 Verification & Testing

Run the unit + Worker end-to-end suite and client bundle budget check:

```bash
npm test              # 10/10 tests passing (crypto, TOTP, JWT, game validation, SSR/SEO, Worker E2E)
npm run check:bundle  # Verifies total gzipped client assets stay under 500 KB (currently 13.28 KB)
```

---

## 📁 Project Structure

```text
├── migrations/
│   ├── 0001_init.sql             # D1 schema (users, profiles, resume_items, projects, links, scores, game_nonces, visits, audit_logs)
│   └── 0002_seed.sql             # Initial bilingual portfolio & sample projects
├── public/                       # Static client assets (47.63 KB raw | 13.28 KB gzipped total)
│   ├── css/main.css              # Dark pixel-art 6-screen styles, notched corners, RTL/LTR logical CSS, @media print
│   ├── favicon.svg               # 16×16 mint/cyan </> pixel emblem
│   ├── i18n/{en,fa}.json         # Strict 17-key bilingual UI dictionary
│   └── js/
│       ├── app.js                # 6-screen router, Print CV, Leaderboard & Bug Ninja wiring
│       ├── sprites.js            # Offscreen-cached pixel sprites (bug, warning, zap, python, php, codeTag, django)
│       └── games/bug-ninja.js    # Decoupled 60fps 420×580 Canvas slasher, split halves & Web Audio SFX
├── scripts/
│   ├── check-bundle.mjs          # Client bundle raw & gzipped budget enforcement
│   └── setup.mjs                 # Interactive PBKDF2 + TOTP + ADMIN_SECRET_PATH generator
├── src/
│   ├── admin-ui/template.js      # Isolated admin SPA (never placed in public/)
│   ├── auth/{crypto,jwt,totp}.js # Web Crypto PBKDF2-SHA256, HS256 JWT, RFC 6238 TOTP
│   ├── config/security.js        # CSP, admin/public headers, CSRF Origin checks, URL sanitization
│   ├── data/store.js             # KV-cached portfolio reads + D1 leaderboard queries
│   ├── routes/{admin,game,public}.js # Request handlers for Admin, Bug Ninja, and Public APIs
│   ├── seo/{llms,og-image,sitemap,ssr}.js # Edge SSR, JSON-LD, llms.txt, sitemap.xml, og-card.svg
│   └── index.js                  # Cloudflare Worker entry point
├── tests/                        # node:test unit & Worker E2E suites
├── site.config.js                # Open-source portfolio defaults
├── wrangler.toml.example         # Worker, D1, KV & [[ratelimits]] template
└── .dev.vars.example             # Local secret environment template
```

---

## 🏷 GitHub Repo Description & Topics

> For repository maintainers configuring `https://github.com/Ariannocode/resume-mini-game`:

- **Suggested Description**:
  `6-screen bilingual (FA RTL / EN LTR) dark pixel-art developer portfolio & Bug Ninja 60fps Canvas slasher on Cloudflare Workers, D1 & KV — 13.3 KB gzipped, Edge SSR, JSON-LD, llms.txt & PBKDF2+TOTP admin.`
- **Suggested Topics**:
  `cloudflare-workers` · `cloudflare-d1` · `developer-portfolio` · `pixel-art` · `html5-canvas` · `bug-ninja` · `bilingual` · `rtl` · `persian` · `edge-ssr` · `llms-txt` · `json-ld` · `totp` · `vanilla-js` · `open-source`

---

## 📄 License

[MIT](./LICENSE) — Fork it, customize `site.config.js`, slice the bugs, and make it yours.
