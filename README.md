<div align="center">

# 👾 Bug Ninja // Pixel-Art Developer Portfolio & Arcade

### **Turn Your Developer Resume Into a Playable 60fps Edge Arcade.**
### **رزومه‌ات را به یک پورتفولیوی پیکسلی و بازی آرکید ۶۰ فریم تبدیل کن!**

**A zero-framework, `56.18 KB` gzipped (including self-hosted pixel fonts!) 6-screen dark pixel-art portfolio & Fruit-Ninja-style HTML5 Canvas slasher — running globally at the edge on Cloudflare Workers, D1 & KV.**

[![Release](https://img.shields.io/badge/Release-v1.1.0-A855F7?style=for-the-badge)](https://github.com/Ariannocode/resume-mini-game/releases/tag/v1.1.0)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1%20%2B%20KV-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Client Bundle](https://img.shields.io/badge/Client%20Bundle-56.18%20KB%20gzipped-68F2A5?style=for-the-badge)](./scripts/check-bundle.mjs)
[![Zero Frameworks](https://img.shields.io/badge/Dependencies-0%20Runtime%20Deps-76E4F7?style=for-the-badge)](#-architecture)
[![Tests](https://img.shields.io/badge/node%20--test-10%2F10%20passing-22C55E?style=for-the-badge)](#-verification--testing)
[![Bilingual](https://img.shields.io/badge/i18n-FA%20(RTL)%20%2F%20EN%20(LTR)-FCD34D?style=for-the-badge)](#-english-overview)
[![Security](https://img.shields.io/badge/Auth-PBKDF2%20%2B%20TOTP%202FA-F05252?style=for-the-badge)](#-6-screen-experience--features)
[![License: MIT](https://img.shields.io/badge/License-MIT-94A3B8?style=for-the-badge)](./LICENSE)

[English Overview](#-english-overview) · [معرفی فارسی](#-معرفی-فارسی) · [Install & Deploy (EN)](#-install--deploy-english) · [نصب و دیپلوی (فارسی)](#-نصب-و-دیپلوی-روی-کلودفلر-فارسی) · [Architecture](#-architecture) · [API & Controls](#-controls--api-reference)

</div>

---

## 🌟 English Overview

Why send a static PDF when recruiters, clients, and fellow devs can **explore your stack, print a clean 1-page CV, and slice bugs at 60fps** right inside your portfolio?

**Bug Ninja Resume** pairs a razor-sharp dark arcade aesthetic (`#0D111A` pixel grid, `#68F2A5` mint, `#76E4F7` cyan, notched `0px` pixel borders, self-hosted `.woff2` pixel fonts) with **Edge SSR** on Cloudflare Workers. It ships with full **English (`LTR`)** and **Persian (`RTL`)** parity, `JSON-LD` structured data, `/llms.txt` for AI search engines, an anti-tamper **device-locked high-score leaderboard**, and a hidden **PBKDF2 + TOTP 2FA** admin console — all with **zero runtime dependencies** and **zero external CDNs**.

### What's New in `v1.1.0`
- **🏆 Highest Score Per Device**: D1 `device_hash` tracking keeps only each player's personal best on the leaderboard and locks their player name per device.
- **📖 In-Game Helper Modal**: Built-in `HOW TO PLAY` guide in both English and Farsi explaining threats (`+10 pts`) vs. healthy code files (`-1 ♥`).
- **🖼 Admin Photo Upload & Score Moderation**: Auto-compressed profile photo upload with instant SSR cache invalidation, plus expanded score management in the hidden admin panel.

---

## 🌟 معرفی فارسی

چرا به‌جای یک رزومه‌ی PDF خشک و تکراری، یک **پورتفولیوی پیکسلی تعاملی** نداشته باشید که کارفرما و بازدیدکننده هم مهارت‌ها و پروژه‌های شما را ببیند، هم با یک کلیک **رزومه PDF یک‌صفحه‌ای** بگیرد و هم با **بازی آرکید ۶۰ فریم Bug Ninja** باگ‌ها را اسلایس کند؟

پروژه **باگ نینجا (Bug Ninja)** یک رزومه و پورتفولیوی ۶ صفحه‌ای با طراحی تاریک پیکسلی و کاملاً دوزبانه (**فارسی راست‌به‌چپ RTL** و **انگلیسی چپ‌به‌راست LTR**) است که بدون هیچ فریم‌ورک یا CDN خارجی، روی **Cloudflare Workers + D1 + KV** اجرا می‌شود:
- **سرعت و حجم فوق‌العاده**: کل فایل‌های کلاینت حتی با فونت‌های پیکسلی اختصاصی فقط **`56.18 KB` (gzipped)** است.
- **سئو و هوش مصنوعی (Edge SSR + AI SEO)**: رندر سمت سرور در لبه شبکه با پشتیبانی کامل از `JSON-LD`، `hreflang`، `sitemap.xml`، `og-card.svg` و `llms.txt`.
- **لیدربورد ضدتقلب (Device-Locked High Score)**: در نسخه `v1.1.0` هر دستگاه فقط بالاترین امتیاز خود را ثبت می‌کند و نام بازیکن روی دستگاه قفل می‌شود.
- **پنل ادمین مخفی و امن**: احراز هویت دو مرحله‌ای (`PBKDF2-SHA256 + TOTP 2FA`)، آپلود خودکار و فشرده‌سازی عکس پروفایل، مدیریت کامل رزومه، پروژه‌ها، لینک‌ها و امتیازها.

---

## ✨ 6-Screen Experience & Features

Designed as a centered `560px` mobile-arcade frame (`320px+` responsive) with `0px`-radius notched pixel borders and CSS logical properties (`margin-inline`, `padding-inline`):

1. **🏠 Home (`#view-home`)** — Mint pixel `</>` emblem, developer headline, notched menu stack (`ABOUT ME`, `PROJECTS`, `PLAY A GAME`, `LET'S CONNECT`, `GITHUB REPOSITORY`), and a subtle `EN` / `فا` switcher pill.
2. **🪪 About Me (`#view-about`)** — Pixel-art developer portrait or custom compressed photo, brag bio, **Print / Save PDF CV** (`@media print` renders full `#view-about` + `#view-projects`), plus notched cards for **Skills**, **Experience**, and **Education**.
3. **🗂 Projects (`#view-projects` & `/(fa|en)/projects/:slug`)** — Notched project cards linking to dedicated Edge SSR project detail pages with `SoftwareSourceCode` JSON-LD and `< BACK` navigation.
4. **⚔️ Bug Ninja (`#view-game` — `420×580` Canvas)** — Fruit-Ninja-style code slasher over a faint scrolling code backdrop with an interactive **How to Play** helper modal:
   - **Slice Threats (`+10 pts`)**: Red Pixel Bug, Yellow Warning (`!`), and Zap Glitch — sliced sprites split into two falling halves with red/cyan pixel particle bursts.
   - **Avoid Healthy Files (`-1 ♥`)**: Mint Python snakes, Cyan `php` pills, Mint `</>` code tags, and Django `dj` badges.
   - **Glowing Cyan Slash Blade**: Pointer/touch swipe trail (`touch-action: none`) with Web Audio 8-bit synth SFX, `P` key / tap-to-resume pause, and auto-pause on tab hide or view switch.
5. **🏆 Game Over & Connect (`#game-over-pane` & `#view-connect`)** — On `0` hearts, displays `FINAL SCORE`, device-locked `ENTER NAME_` input, solid mint `SUBMIT SCORE` backed by HMAC `gameToken` + D1 `game_nonces` replay protection (`409` on replay, zero KV writes), and a `01`–`10` personal-best leaderboard; plus a `2×2` pixel-icon **Let's Connect** grid.
6. **🔐 Hidden Admin Console (`/<ADMIN_SECRET_PATH>`)** — Never placed in `public/`. Served exclusively from `src/admin-ui/template.js` behind constant-time `ADMIN_SECRET_PATH` matching with `X-Robots-Tag: noindex, nofollow`, strict CSP, CSRF `Origin` checks, `PBKDF2-SHA256` + `RFC 6238` TOTP 2FA (atomic `last_totp_step` replay guard), `HttpOnly; Secure; SameSite=Strict` JWT cookies, native `[[ratelimits]]`, and `audit_logs`.

---

## 🏗 Architecture

```mermaid
flowchart LR
    Client["Browser Client\n(56.18 KB gzipped incl. Pixel Fonts\n6-Screen UI + Bug Ninja Canvas)"]

    subgraph Edge["Cloudflare Worker (src/index.js)"]
        SSR["Edge SSR & SEO\n(/fa/, /en/, /projects/:slug,\n/sitemap.xml, /llms.txt, /og-card.svg)"]
        PublicAPI["Public & Game API\n(/api/profile, /api/visits,\n/api/game/start, /api/scores)"]
        AdminGate["Hidden Admin Gate\n(ADMIN_SECRET_PATH + CSRF +\nPBKDF2 + TOTP + JWT)"]
    end

    subgraph Storage["Cloudflare Storage & Protection"]
        D1[("Cloudflare D1 (DB)\nusers, profiles, resume_items,\nprojects, links, scores (device_hash),\ngame_nonces, visits, audit_logs")]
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

## 🚀 Install & Deploy (English)

Deploy your own live copy on **Cloudflare Workers Free Tier** in under 5 minutes.

### Prerequisites
- **Node.js `18+`** and **npm**
- A free **[Cloudflare](https://dash.cloudflare.com/)** account

### 1. Clone & Install
```bash
git clone https://github.com/Ariannocode/resume-mini-game.git
cd resume-mini-game
npm install
```

### 2. Create Cloudflare D1 & KV Resources
```bash
npx wrangler login
npx wrangler d1 create packet-hero-db
npx wrangler kv namespace create CONTENT_KV
```
Copy `wrangler.toml.example` to `wrangler.toml` and paste your `database_id` and KV `id`:
```bash
cp wrangler.toml.example wrangler.toml
cp .dev.vars.example .dev.vars
```
> Set `DEFAULT_LANG = "en"` or `"fa"` and your `SITE_ORIGIN` (e.g. `https://resume.yourdomain.com`) inside `wrangler.toml`.

### 3. Customize Your Portfolio Defaults
Edit [`site.config.js`](./site.config.js) with your GitHub repository URL, default language, and fallback bilingual profile metadata.

### 4. Migrate, Seed & Generate Admin 2FA Credentials
```bash
# Local D1 schema + seed + device-hash migration
npm run db:migrate:local
npm run db:seed:local
npx wrangler d1 execute DB --local --file=./migrations/0003_scores_device_hash.sql

# Interactive setup: generates PBKDF2 hash, ADMIN_SECRET_PATH & TOTP otpauth:// URI
npm run setup
npx wrangler d1 execute DB --local --file=./migrations/9999_local_admin.sql
```
Scan the generated `otpauth://` URI (or secret) into **Google Authenticator**, **Aegis**, or **1Password**, and copy the generated `ADMIN_SECRET_PATH` and secrets into `.dev.vars`. *(Never commit `.dev.vars`, `wrangler.toml`, or `migrations/9999_local_admin.sql`.)*

### 5. Run Locally
```bash
npm run dev
```
Visit `http://localhost:8787/en/` or `http://localhost:8787/fa/`, and access your hidden admin panel at `http://localhost:8787/<YOUR_ADMIN_SECRET_PATH>`.

### 6. Deploy to Production (`*.workers.dev` or Custom Domain)
```bash
# 1. Push production secrets
npx wrangler secret put ADMIN_SECRET_PATH
npx wrangler secret put JWT_SECRET
npx wrangler secret put GAME_TOKEN_SECRET
npx wrangler secret put VISIT_SALT

# 2. Apply migrations & admin user to remote D1
npm run db:migrate:remote
npm run db:seed:remote
npx wrangler d1 execute DB --remote --file=./migrations/0003_scores_device_hash.sql
npx wrangler d1 execute DB --remote --file=./migrations/9999_local_admin.sql

# 3. Deploy to Cloudflare Edge
npm run deploy
```

---

## 🇮🇷 نصب و دیپلوی روی کلودفلر (فارسی)

می‌توانید نسخه شخصی خودتان را در کمتر از ۵ دقیقه به‌صورت **رایگان** روی **Cloudflare Workers** بالا بیاورید.

### پیش‌نیازها
- **Node.js نسخه ۱۸ یا بالاتر** و **npm**
- یک اکانت رایگان **[Cloudflare](https://dash.cloudflare.com/)**

### ۱. دریافت پروژه و نصب وابستگی‌ها
```bash
git clone https://github.com/Ariannocode/resume-mini-game.git
cd resume-mini-game
npm install
```

### ۲. ساخت دیتابیس D1 و فضای KV در کلودفلر
```bash
npx wrangler login
npx wrangler d1 create packet-hero-db
npx wrangler kv namespace create CONTENT_KV
```
فایل `wrangler.toml.example` را با نام `wrangler.toml` کپی کنید و شناسه‌های `database_id` و `id` مربوط به KV را در آن قرار دهید. همچنین `.dev.vars.example` را با نام `.dev.vars` کپی کنید:
```bash
cp wrangler.toml.example wrangler.toml
cp .dev.vars.example .dev.vars
```
> در فایل `wrangler.toml` می‌توانید `DEFAULT_LANG = "fa"` (یا `"en"`) و دامنه اصلی خود را در `SITE_ORIGIN` تنظیم کنید.

### ۳. شخصی‌سازی اطلاعات پیش‌فرض
فایل [`site.config.js`](./site.config.js) را باز کنید و لینک گیت‌هاب، زبان پیش‌فرض و اطلاعات پایه رزومه خود را ویرایش کنید (بقیه محتوا را بعداً از پنل ادمین هم می‌توانید تغییر دهید).

### ۴. اجرای مایگریشن‌ها و ساخت رمز دو مرحله‌ای ادمین
```bash
# اجرای ساختار دیتابیس، داده‌های اولیه و مایگریشن قفل دستگاه روی دیتابیس لوکال
npm run db:migrate:local
npm run db:seed:local
npx wrangler d1 execute DB --local --file=./migrations/0003_scores_device_hash.sql

# ساخت رمز عبور PBKDF2، مسیر مخفی ادمین و کلید TOTP
npm run setup
npx wrangler d1 execute DB --local --file=./migrations/9999_local_admin.sql
```
لینک `otpauth://` چاپ‌شده در ترمینال را در برنامه **Google Authenticator** یا **Aegis** اسکن کنید و مقادیر `ADMIN_SECRET_PATH` و سکرت‌ها را داخل فایل `.dev.vars` قرار دهید. *(هرگز فایل‌های `.dev.vars`، `wrangler.toml` و `migrations/9999_local_admin.sql` را در گیت کامیت نکنید.)*

### ۵. تست روی سیستم شخصی (لوکال)
```bash
npm run dev
```
حالا سایت روی `http://localhost:8787/fa/` و `http://localhost:8787/en/` بالا می‌آید و پنل ادمین در آدرس `http://localhost:8787/<ADMIN_SECRET_PATH>` در دسترس است.

### ۶. استقرار نهایی (Deploy) روی اینترنت
```bash
# ۱. ثبت سکرت‌های امنیتی در کلودفلر
npx wrangler secret put ADMIN_SECRET_PATH
npx wrangler secret put JWT_SECRET
npx wrangler secret put GAME_TOKEN_SECRET
npx wrangler secret put VISIT_SALT

# ۲. اجرای مایگریشن‌ها و ثبت یوزر ادمین روی دیتابیس ریموت کلودفلر
npm run db:migrate:remote
npm run db:seed:remote
npx wrangler d1 execute DB --remote --file=./migrations/0003_scores_device_hash.sql
npx wrangler d1 execute DB --remote --file=./migrations/9999_local_admin.sql

# ۳. دیپلوی نهایی روی شبکه لبه کلودفلر
npm run deploy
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
| **Bug Ninja** | `?` Helper / `P` Key | Open How-to-Play guide; pause/resume gameplay (auto-pauses on tab hide) |

### Worker Endpoints

| Layer | Method & Path | Purpose |
| :--- | :--- | :--- |
| **SSR / SEO** | `GET /`, `GET /fa/`, `GET /en/` | Edge-rendered 6-screen bilingual portfolio & leaderboard |
| **SSR / SEO** | `GET /(fa\|en)/projects/:slug` | Edge-rendered project detail page with `SoftwareSourceCode` JSON-LD |
| **SEO / AI** | `GET /robots.txt`, `/sitemap.xml`, `/llms.txt`, `/og-card.svg` | Dynamic crawler rules, bilingual sitemap, AI summary, and SVG OG card |
| **Public API** | `GET /api/profile`, `/api/resume`, `/api/projects`, `/api/links` | Cached JSON feeds for portfolio data |
| **Public API** | `POST /api/visits` | Privacy-preserving daily-salted visit counter (`RL_PUBLIC`) |
| **Game API** | `POST /api/game/start` | Issues HMAC-signed single-use `gameToken` (`nonce` + `startedAt`) |
| **Game API** | `GET /api/scores`, `POST /api/scores` | Fetch top 10 scores; verify token, device-locked high score & D1 nonce (`409` on replay) |
| **Admin Gate** | `GET /<ADMIN_SECRET_PATH>` | Hidden SSR admin console (`404` on `/admin` or mismatched paths) |
| **Admin API** | `POST /api/admin/login`, `/verify-totp`, `/logout` | 2-stage PBKDF2 + TOTP authentication & `HttpOnly` JWT cookie management |
| **Admin API** | `GET /api/admin/bootstrap`, `PUT /profile`, CRUD `/resume`, `/projects`, `/links`, `/scores` | Authenticated CMS operations + automatic `CONTENT_KV` cache invalidation |

---

## 🧪 Verification & Testing

Run the unit + Worker end-to-end suite and client bundle budget check:

```bash
npm test              # 10/10 tests passing (crypto, TOTP, JWT, game validation, SSR/SEO, Worker E2E)
npm run check:bundle  # Verifies total gzipped client assets stay under 500 KB (currently 56.18 KB)
```

---

## 📁 Project Structure

```text
├── migrations/
│   ├── 0001_init.sql               # D1 schema (users, profiles, resume_items, projects, links, scores, game_nonces, visits, audit_logs)
│   ├── 0002_seed.sql               # Initial bilingual portfolio & sample projects
│   └── 0003_scores_device_hash.sql # Device-hash unique high-score & player name lock migration
├── public/                         # Static client assets (99.11 KB raw | 56.18 KB gzipped total)
│   ├── css/main.css                # Dark pixel-art 6-screen styles, notched corners, RTL/LTR logical CSS, @media print
│   ├── fonts/                      # Self-hosted pixel fonts (noqte, silkscreen, unixel .woff2)
│   ├── favicon.svg                 # 16×16 mint/cyan </> pixel emblem
│   ├── i18n/{en,fa}.json           # Strict bilingual UI dictionary
│   └── js/
│       ├── app.js                  # 6-screen router, Print CV, Leaderboard & Bug Ninja wiring
│       ├── sprites.js              # Offscreen-cached pixel sprites (bug, warning, zap, python, php, codeTag, django)
│       └── games/bug-ninja.js      # Decoupled 60fps 420×580 Canvas slasher, split halves & Web Audio SFX
├── scripts/
│   ├── check-bundle.mjs            # Client bundle raw & gzipped budget enforcement
│   └── setup.mjs                   # Interactive PBKDF2 + TOTP + ADMIN_SECRET_PATH generator
├── src/
│   ├── admin-ui/template.js        # Isolated admin SPA (never placed in public/)
│   ├── auth/{crypto,jwt,totp}.js   # Web Crypto PBKDF2-SHA256, HS256 JWT, RFC 6238 TOTP
│   ├── config/security.js          # CSP, admin/public headers, CSRF Origin checks, URL sanitization
│   ├── data/store.js               # KV-cached portfolio reads + D1 leaderboard queries
│   ├── routes/{admin,game,public}.js # Request handlers for Admin, Bug Ninja, and Public APIs
│   ├── seo/{llms,og-image,sitemap,ssr}.js # Edge SSR, JSON-LD, llms.txt, sitemap.xml, og-card.svg
│   └── index.js                    # Cloudflare Worker entry point
├── tests/                          # node:test unit & Worker E2E suites
├── site.config.js                  # Open-source portfolio defaults
├── wrangler.toml.example           # Worker, D1, KV & [[ratelimits]] template
└── .dev.vars.example               # Local secret environment template
```

---

## 📄 License

[MIT](./LICENSE) — Fork it, customize `site.config.js`, slice the bugs, and make it yours.
