<div align="center">

<a href="https://arian-naseri-resume.barnamz-party.workers.dev">
  <img src="./.github/assets/banner.svg" alt="Bug Ninja — Pixel-Art Developer Portfolio & 60fps Edge Arcade" width="100%"/>
</a>

# 👾 Bug Ninja // Pixel-Art Developer Portfolio & Edge Arcade

### **Turn Your Developer Resume Into a Playable 60fps Edge Arcade.**
### **رزومه‌ات را به یک پورتفولیوی پیکسلی و بازی آرکید ۶۰ فریم تبدیل کن!**

**A zero-framework, `63.69 KB` gzipped (including self-hosted pixel fonts!) 6-screen bilingual (`FA RTL` / `EN LTR`) developer portfolio & Fruit-Ninja-style HTML5 Canvas slasher — themed in 4 arcade palettes and running globally at the edge on Cloudflare Workers, D1 & KV.**

<p>
  <a href="https://arian-naseri-resume.barnamz-party.workers.dev">
    <img src="https://img.shields.io/badge/▶%20LIVE%20DEMO-Try%20clicking%20the%20jumping%20bugs!-68F2A5?style=for-the-badge&labelColor=0D111A" alt="Live Demo — Try clicking the jumping bugs!"/>
  </a>
</p>

[![Client Bundle](https://img.shields.io/badge/Client%20Bundle-63.69%20KB%20gzipped-68F2A5?style=for-the-badge)](./scripts/check-bundle.mjs)
[![Zero Frameworks](https://img.shields.io/badge/Dependencies-0%20Runtime%20Deps-76E4F7?style=for-the-badge)](#-architecture)
[![Pixel Themes](https://img.shields.io/badge/Themes-4%20Pixel%20Themes-FF6B9D?style=for-the-badge)](#-4-theme-arcade-pack)
[![Bilingual](https://img.shields.io/badge/i18n-FA%20(RTL)%20%2F%20EN%20(LTR)-FCD34D?style=for-the-badge)](#-english-overview)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1%20%2B%20KV-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Security](https://img.shields.io/badge/Auth-PBKDF2%20%2B%20TOTP%202FA-F05252?style=for-the-badge)](#-6-screen-experience--features)
[![License: MIT](https://img.shields.io/badge/License-MIT-94A3B8?style=for-the-badge)](./LICENSE)

[Live Demo](https://arian-naseri-resume.barnamz-party.workers.dev) · [What's New](#-whats-new) · [English Overview](#-english-overview) · [معرفی فارسی](#-معرفی-فارسی) · [60-Second Deploy](#-60-second-deploy-guide-english) · [نصب و دیپلوی (فارسی)](#-نصب-و-دیپلوی-روی-کلودفلر-فارسی) · [Architecture](#-architecture)

</div>

---

## 🎮 Live Demo

👉 **[https://arian-naseri-resume.barnamz-party.workers.dev](https://arian-naseri-resume.barnamz-party.workers.dev)** — **Try swiping the jumping bugs at the bottom!** *(روی باگ‌های جهنده پایین صفحه دست بکش و بازی رو شروع کن!)*

---

## 🚀 What's New

- **🐛 Interactive Frameless Bug Teaser (`#home-bug-canvas`)**: Pixel bugs launch in parabolic arcs right out of the bottom of the Home screen with zero frame/box — swipe across or tap any bug with the glowing slash blade to split it and enter **Bug Ninja**.
- **🌐 Bilingual Spoken Languages**: Dedicated **Languages** card in **About Me** backed by the D1 `languages` table (`migrations/0004_languages.sql`), stepped pixel proficiency bars, `knowsLanguage` in `Person` JSON-LD, and full Admin CRUD.
- **🏆 `#11+` Challengers Leaderboard & Rank Spotlight**: Go beyond the Top 10 with paginated `#11+` challengers (`GET /api/scores?offset=...&limit=...`), a **Rank Spotlight** banner showing your global rank out of total players and points needed to reach the Top 10, auto-scroll to your row, and a 1-tap Share / Challenge CTA.
- **🎨 4-Theme Arcade Pack**: Switch the entire portfolio's look from the hidden Admin Console — synchronized live across Edge SSR (`data-theme` & `<meta name="theme-color">`), the **Bug Ninja** Canvas renderer, and dynamic `/og-card.svg` social previews.
- **📱 Phone-First 1-Screen Ergonomics**: `100dvh` arcade viewport fit, `touch-action: none` slash canvas, 1-tap HUD **Mute (`#btn-mute-sfx`)** and **Pause (`#btn-pause-game`)** buttons, `44px` mobile tap targets, and native mobile Share sheet (`navigator.share` with clipboard fallback).

### 🎨 4-Theme Arcade Pack

<div align="center">
  <img src="./.github/assets/themes-preview.svg" alt="4-Theme Arcade Pack: Cyber Dark, Retro CRT Amber, Classic Handheld, Midnight Sakura" width="100%"/>
</div>

| Theme ID | Name | Background | Primary | Secondary |
| :--- | :--- | :--- | :--- | :--- |
| `cyber` | **Cyber Dark** *(Default)* | `#0D111A` | `#68F2A5` | `#76E4F7` |
| `amber` | **Retro CRT Amber** | `#0B0906` | `#FFB000` | `#FFE082` |
| `handheld` | **Classic Handheld (DMG)** | `#0E1911` | `#9BBC0F` | `#CADC9F` |
| `sakura` | **Midnight Sakura Arcade** | `#130D1A` | `#FF6B9D` | `#C084FC` |

---

## 🌟 English Overview

Why send a static PDF when recruiters, clients, and fellow devs can **explore your stack, check your spoken languages, print a clean 1-page CV, and slice bugs at 60fps** right inside your portfolio?

**Bug Ninja Resume** pairs a crisp notched `0px` pixel-art aesthetic (4 admin-selectable themes, self-hosted `.woff2` pixel fonts) with **Edge SSR** on Cloudflare Workers. It ships with full **English (`LTR`)** and **Persian (`RTL`)** parity, `JSON-LD` structured data (`Person`, `ProfilePage`, `WebSite`, `VideoGame`, `SoftwareSourceCode`), `/llms.txt` for AI search engines, an anti-tamper **device-locked high-score leaderboard with `#11+` pagination**, and a hidden **PBKDF2 + TOTP 2FA** admin console — all in **`63.69 KB` gzipped** with **zero runtime dependencies** and **zero external CDNs**.

---

## 🌟 معرفی فارسی

چرا به‌جای یک رزومه‌ی PDF خشک و تکراری، یک **پورتفولیوی پیکسلی تعاملی** نداشته باشید که کارفرما و بازدیدکننده هم مهارت‌ها، زبان‌ها و پروژه‌های شما را ببیند، هم با یک کلیک **رزومه PDF یک‌صفحه‌ای** بگیرد و هم با **کشیدن دست روی باگ‌های جهنده پایین صفحه** وارد **بازی آرکید ۶۰ فریم Bug Ninja** شود؟

پروژه **باگ نینجا (Bug Ninja)** یک رزومه و پورتفولیوی ۶ صفحه‌ای دوزبانه (**فارسی راست‌به‌چپ RTL** و **انگلیسی چپ‌به‌راست LTR**) است که بدون هیچ فریم‌ورک یا CDN خارجی، روی **Cloudflare Workers + D1 + KV** اجرا می‌شود:
- **سرعت و حجم فوق‌العاده**: کل فایل‌های کلاینت حتی با فونت‌های پیکسلی اختصاصی فقط **`63.69 KB` (gzipped)** است.
- **۴ تم پیکسلی اختصاصی (4-Theme Arcade Pack)**: امکان تغییر تم از پنل ادمین بین `Cyber Dark`، `Retro CRT Amber`، `Classic Handheld` و `Midnight Sakura` با همگام‌سازی کامل روی SSR، بازی Canvas و کارت `/og-card.svg`.
- **طراحی اول-موبایل (Phone-First)**: فیت کامل صفحه با `100dvh`، دکمه‌های سریع قطع صدا و توقف در HUD بازی، دکمه‌های لمسی ۴۴ پیکسلی و اشتراک‌گذاری رکورد با Share Sheet بومی موبایل.
- **لیدربورد کامل + Spotlight رتبه**: ثبت بالاترین امتیاز هر دستگاه با قفل نام، نمایش رتبه دقیق بین کل بازیکنان، اسکرول خودکار به جایگاه شما و صفحه‌بندی چالشگران `#11+`.
- **بخش زبان‌ها + سئو و هوش مصنوعی**: جدول `languages` در D1 با نوار تسلط پیکسلی و اسکیمای `knowsLanguage` در `JSON-LD` در کنار `hreflang`، `sitemap.xml`، `og-card.svg` و `llms.txt`.
- **پنل ادمین مخفی و امن**: احراز هویت دو مرحله‌ای (`PBKDF2-SHA256 + TOTP 2FA`)، آپلود خودکار و فشرده‌سازی عکس پروفایل و مدیریت کامل رزومه، زبان‌ها، پروژه‌ها، لینک‌ها و امتیازها.

---

## ✨ 6-Screen Experience & Features

Designed as a centered mobile-arcade frame (`320px+` responsive, `100dvh` game viewport) with `0px`-radius notched pixel borders and CSS logical properties (`margin-inline`, `padding-inline`):

1. **🏠 Home (`#view-home`)** — Pixel `</>` emblem, developer headline, notched menu stack (`ABOUT ME`, `PROJECTS`, `PLAY A GAME`, `LET'S CONNECT`, `GITHUB REPOSITORY`), `EN` / `فا` language pill, and the **Frameless Swipeable Bug Teaser (`#home-bug-canvas`)** where parabolic bugs can be sliced just like inside Bug Ninja to enter the game.
2. **🪪 About Me (`#view-about`)** — Pixel portrait or auto-compressed profile photo, bio, **Print / Save PDF CV** (`@media print` renders `#view-about` + `#view-projects`), notched cards for **Skills**, **Experience**, **Education**, and **Languages** with stepped pixel proficiency bars.
3. **🗂 Projects (`#view-projects` & `/(fa|en)/projects/:slug`)** — Notched project cards linking to dedicated Edge SSR project detail pages with `SoftwareSourceCode` JSON-LD and `< BACK` navigation.
4. **⚔️ Bug Ninja (`#view-game` — Responsive 60fps Canvas)** — Fruit-Ninja-style code slasher over a scrolling code backdrop with an interactive **How to Play** helper modal, theme-synced palette, and phone-first HUD controls:
   - **Slice Threats (`+10 pts`)**: Red Pixel Bug, Yellow Warning (`!`), and Zap Glitch — sliced sprites split into two falling halves with particle bursts.
   - **Avoid Healthy Files (`-1 ♥`)**: Mint Python snakes, Cyan `php` pills, Mint `</>` code tags, and Django `dj` badges.
   - **Glowing Slash Blade & HUD**: Pointer/touch swipe trail (`touch-action: none`), 1-tap HUD **Mute (`#btn-mute-sfx`)** and **Pause (`#btn-pause-game`)** buttons, Web Audio 8-bit synth SFX, `P` key toggle, and auto-pause on tab hide or view switch.
5. **🏆 Game Over, `#11+` Leaderboard & Connect (`#game-over-pane` & `#view-connect`)** — On `0` hearts, displays `FINAL SCORE`, device-locked `ENTER NAME_` input, HMAC `gameToken` + D1 `game_nonces` anti-tamper submission (`409` on replay, zero KV writes), **Rank Spotlight** banner, Top 10 + expandable `#11+` Challengers pagination, native mobile **Share / Challenge** CTA, and a `2×2` pixel-icon **Let's Connect** grid.
6. **🔐 Hidden Admin Console (`/<ADMIN_SECRET_PATH>`)** — Never placed in `public/`. Served exclusively from `src/admin-ui/template.js` behind constant-time `ADMIN_SECRET_PATH` matching with `X-Robots-Tag: noindex, nofollow`, strict CSP, CSRF `Origin` checks, `PBKDF2-SHA256` + `RFC 6238` TOTP 2FA (atomic `last_totp_step` replay guard), `HttpOnly; Secure; SameSite=Strict` JWT cookies, native `[[ratelimits]]`, theme picker, Languages CRUD, and `audit_logs`.

---

## 🏗 Architecture

```mermaid
flowchart LR
    Client["Browser Client\n(63.02 KB gzipped incl. Pixel Fonts\n4 Themes · Phone-First Bug Ninja Canvas)"]

    subgraph Edge["Cloudflare Worker (src/index.js)"]
        SSR["Edge SSR & SEO\n(/fa/, /en/, /projects/:slug,\n/sitemap.xml, /llms.txt, /og-card.svg)"]
        PublicAPI["Public & Game API\n(/api/profile, /api/languages,\n/api/visits, /api/game/start,\n/api/scores?offset=&limit=)"]
        AdminGate["Hidden Admin Gate\n(ADMIN_SECRET_PATH + CSRF +\nPBKDF2 + TOTP + JWT)"]
    end

    subgraph Storage["Cloudflare Storage & Protection"]
        D1[("Cloudflare D1 (DB)\nusers, profiles (active_theme),\nresume_items, languages, projects,\nlinks, scores (device_hash),\ngame_nonces, visits, audit_logs")]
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

## ⚡ 60-Second Deploy Guide (English)

Deploy your own live copy on **Cloudflare Workers Free Tier** in minutes.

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
Edit [`site.config.js`](./site.config.js) with your GitHub repository URL, default language, default theme (`cyber`, `amber`, `handheld`, or `sakura`), and fallback bilingual profile & languages metadata.

### 4. Migrate, Seed & Generate Admin 2FA Credentials
```bash
# Local D1 schema + seed + device-hash & languages migrations
npm run db:migrate:local
npm run db:seed:local
npx wrangler d1 execute DB --local --file=./migrations/0003_scores_device_hash.sql
npx wrangler d1 execute DB --local --file=./migrations/0004_languages.sql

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
npx wrangler d1 execute DB --remote --file=./migrations/0004_languages.sql
npx wrangler d1 execute DB --remote --file=./migrations/9999_local_admin.sql

# 3. Deploy to Cloudflare Edge
npm run deploy
```

---

## 🇮🇷 نصب و دیپلوی روی کلودفلر (فارسی)

می‌توانید نسخه شخصی خودتان را در چند دقیقه به‌صورت **رایگان** روی **Cloudflare Workers** بالا بیاورید.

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
فایل [`site.config.js`](./site.config.js) را باز کنید و لینک گیت‌هاب، زبان پیش‌فرض، تم پیش‌فرض (`cyber`، `amber`، `handheld` یا `sakura`) و اطلاعات پایه رزومه و زبان‌ها را ویرایش کنید (بقیه محتوا و تغییر تم را بعداً از پنل ادمین هم می‌توانید مدیریت کنید).

### ۴. اجرای مایگریشن‌ها و ساخت رمز دو مرحله‌ای ادمین
```bash
# اجرای ساختار دیتابیس، داده‌های اولیه، قفل دستگاه و جدول زبان‌ها روی دیتابیس لوکال
npm run db:migrate:local
npm run db:seed:local
npx wrangler d1 execute DB --local --file=./migrations/0003_scores_device_hash.sql
npx wrangler d1 execute DB --local --file=./migrations/0004_languages.sql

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
npx wrangler d1 execute DB --remote --file=./migrations/0004_languages.sql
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
| **Jumping Bugs** | Swipe / Tap `#home-bug-canvas` | Slice parabolic bugs at the bottom of Home with the slash blade to enter Bug Ninja |
| **Language** | `EN` / `فا` Pill | Switch between English (`LTR`) and Persian (`RTL`) Edge SSR routes |
| **Resume** | Print CV Button | Print or save a clean 1-page PDF (`#view-about` + `#view-projects`) |
| **Bug Ninja** | Swipe / Drag (Mouse or Touch) | Draw the slash blade to slice threats (`+10`) and dodge healthy files (`touch-action: none`) |
| **Bug Ninja HUD** | Mute (`#btn-mute-sfx`) / Pause (`#btn-pause-game`) / `P` Key | Toggle 8-bit Web Audio SFX; pause/resume gameplay (auto-pauses on tab hide) |
| **Leaderboard** | `#11+` Toggle / Share CTA | Expand `#11+` challengers, view Rank Spotlight, and share challenge via native Share sheet or clipboard |

### Worker Endpoints

| Layer | Method & Path | Purpose |
| :--- | :--- | :--- |
| **SSR / SEO** | `GET /`, `GET /fa/`, `GET /en/` | Edge-rendered 6-screen bilingual portfolio, languages & themed UI |
| **SSR / SEO** | `GET /(fa\|en)/projects/:slug` | Edge-rendered project detail page with `SoftwareSourceCode` JSON-LD |
| **SEO / AI** | `GET /robots.txt`, `/sitemap.xml`, `/llms.txt`, `/og-card.svg` | Dynamic crawler rules, bilingual sitemap, AI summary, and theme-aware SVG OG card |
| **Public API** | `GET /api/profile`, `/api/resume`, `/api/projects`, `/api/links`, `/api/languages` | Cached JSON feeds for portfolio, projects, links, and spoken languages |
| **Public API** | `POST /api/visits` | Privacy-preserving daily-salted visit counter (`RL_PUBLIC`) |
| **Game API** | `POST /api/game/start` | Issues HMAC-signed single-use `gameToken` (`nonce` + `startedAt`) |
| **Game API** | `GET /api/scores?offset=&limit=`, `POST /api/scores` | Paginated leaderboard + total count; verify token, device-locked high score & D1 nonce (`409` on replay) |
| **Admin Gate** | `GET /<ADMIN_SECRET_PATH>` | Hidden SSR admin console (`404` on `/admin` or mismatched paths) |
| **Admin API** | `POST /api/admin/login`, `/verify-totp`, `/logout` | 2-stage PBKDF2 + TOTP authentication & `HttpOnly` JWT cookie management |
| **Admin API** | `GET /api/admin/bootstrap`, `PUT /profile`, CRUD `/resume`, `/languages`, `/projects`, `/links`, `/scores` | Authenticated CMS operations + theme switching + automatic `CONTENT_KV` cache invalidation |

---

## 🧪 Verification & Testing

Run the unit + Worker end-to-end test suite and client bundle budget check:

```bash
npm test              # node --test tests/*.test.js (auth, TOTP, JWT, game anti-tamper, SSR/SEO, Worker E2E)
npm run check:bundle  # Verifies total gzipped client assets stay under 500 KB (currently 63.69 KB)
```

---

## 📁 Project Structure

```text
├── .github/
│   └── assets/
│       ├── banner.svg              # 1200×380 pixel-art repo hero banner
│       └── themes-preview.svg      # 1200×320 4-theme arcade palette preview
├── migrations/
│   ├── 0001_init.sql               # D1 schema (users, profiles, resume_items, projects, links, scores, game_nonces, visits, audit_logs)
│   ├── 0002_seed.sql               # Initial bilingual portfolio & sample projects
│   ├── 0003_scores_device_hash.sql # Device-hash unique high-score & player name lock migration
│   └── 0004_languages.sql          # Bilingual spoken languages table & seed
├── public/                         # Static client assets (136.78 KB raw | 63.69 KB gzipped total)
│   ├── css/main.css                # 4-theme pixel-art styles, 100dvh mobile layout, RTL/LTR logical CSS, @media print
│   ├── fonts/                      # Self-hosted pixel fonts (noqte, silkscreen, unixel .woff2)
│   ├── favicon.svg                 # 16×16 mint/cyan </> pixel emblem
│   ├── i18n/{en,fa}.json           # Strict bilingual UI dictionary (40/40 keys)
│   └── js/
│       ├── app.js                  # 6-screen router, jumping bugs, #11+ leaderboard, share & HUD wiring
│       ├── sprites.js              # Offscreen-cached pixel sprites (bug, warning, zap, python, php, codeTag, django)
│       └── games/bug-ninja.js      # Decoupled 60fps Canvas slasher, theme color sync, mute/pause & Web Audio SFX
├── scripts/
│   ├── check-bundle.mjs            # Client bundle raw & gzipped budget enforcement
│   └── setup.mjs                   # Interactive PBKDF2 + TOTP + ADMIN_SECRET_PATH generator
├── src/
│   ├── admin-ui/template.js        # Isolated admin SPA (never placed in public/)
│   ├── auth/{crypto,jwt,totp}.js   # Web Crypto PBKDF2-SHA256, HS256 JWT, RFC 6238 TOTP
│   ├── config/security.js          # CSP, admin/public headers, CSRF Origin checks, URL sanitization
│   ├── data/store.js               # KV-cached portfolio reads, languages & paginated D1 leaderboard queries
│   ├── routes/{admin,game,public}.js # Request handlers for Admin, Bug Ninja, and Public APIs
│   ├── seo/{llms,og-image,sitemap,ssr}.js # Edge SSR, JSON-LD, llms.txt, sitemap.xml, theme-aware og-card.svg
│   └── index.js                    # Cloudflare Worker entry point
├── tests/                          # node:test unit & Worker E2E suites
├── site.config.js                  # Open-source portfolio defaults & 4-theme palettes
├── wrangler.toml.example           # Worker, D1, KV & [[ratelimits]] template
└── .dev.vars.example               # Local secret environment template
```

---

## 📄 License

[MIT](./LICENSE) — Fork it, customize [`site.config.js`](./site.config.js), slice the bugs, and make it yours.
