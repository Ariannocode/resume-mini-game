-- Public Bilingual Seed Content (Safe for Open-Source Repository)
INSERT OR IGNORE INTO site_profile (
    id, display_name_fa, display_name_en, headline_fa, headline_en,
    bio_fa, bio_en, now_status_fa, now_status_en,
    seo_keywords_fa, seo_keywords_en, active_theme
) VALUES (
    1,
    'آریان',
    'Arian',
    'توسعه‌دهنده سیستم‌ها، بک‌اند و معماری Edge',
    'Systems, Backend & Edge Architecture Developer',
    'مهندس نرم‌افزار علاقه‌مند به ساخت سیستم‌های سریع، سبک و مقاوم در برابر خطا روی لبه شبکه، طراحی APIهای امن و تجربه‌های تعاملی پیکسلی.',
    'Software engineer focused on ultra-lightweight edge architectures, resilient APIs, SQLite/D1 data modeling, and playful pixel-art web experiences.',
    'در حال توسعه کیت پورتفولیوی اوپن‌سورس روی Cloudflare Workers و مینی‌بازی Packet Hero',
    'Building an open-source Cloudflare Workers portfolio kit & Packet Hero arcade',
    'رزومه برنامه‌نویس, توسعه بک‌اند, کلودفلر ورکرز, پورتفولیو اوپن‌سورس, Packet Hero',
    'developer resume, backend engineer, cloudflare workers, open source portfolio, pixel art game',
    'cyber'
);

INSERT OR IGNORE INTO resume (id, section_type, title_fa, title_en, subtitle_fa, subtitle_en, body_fa, body_en, period_label, sort_order) VALUES
(1, 'experience', 'مهندس ارشد بک‌اند و Edge', 'Senior Backend & Edge Engineer', 'سیستم‌های توزیع‌شده ابری', 'Distributed Cloud Systems', 'طراحی APIهای کم‌تاخیر با Cloudflare Workers، بهینه‌سازی کوئری‌های D1 و پیاده‌سازی احراز هویت رمزنگاری‌شده بدون وابستگی‌های سنگین.', 'Architected low-latency Cloudflare Worker APIs, tuned SQLite/D1 schemas, and built zero-dependency Web Crypto authentication.', '2024 - Present', 1),
(2, 'experience', 'توسعه‌دهنده فول‌استک', 'Full-Stack Software Developer', 'پلتفرم‌های وب مقیاس‌پذیر', 'Scalable Web Platforms', 'ساخت سرویس‌های پایتون/جنگو و رابط‌های کاربری واکنش‌گرا با تمرکز بر سرعت بارگذاری، سئو فنی و امنیت لایه اپلیکیشن.', 'Built Python/Django services and responsive frontends focused on Core Web Vitals, technical SEO, and application security.', '2021 - 2024', 2),
(3, 'education', 'کارشناسی مهندسی کامپیوتر', 'B.Sc. in Computer Engineering', 'گرایش نرم‌افزار و سیستم‌ها', 'Software & Distributed Systems', 'تمرکز بر الگوریتم‌ها، شبکه‌های کامپیوتری، سیستم‌های عامل و امنیت اطلاعات.', 'Focused on algorithms, computer networks, operating systems, and information security.', '2017 - 2021', 3),
(4, 'skill', 'بک‌اند و Edge', 'Backend & Edge', 'Cloudflare Workers, D1, Python, Django, PHP, REST', 'Cloudflare Workers, D1, Python, Django, PHP, REST', 'طراحی معماری‌های سبک، کشینگ چندلایه و دیتابیس‌های رابطه‌ای پرسرعت.', 'Lightweight architectures, multi-layer caching, and indexed relational databases.', 'Core', 4),
(5, 'skill', 'فرانت‌اند و بازی‌سازی وب', 'Frontend & Web Arcade', 'HTML5 Canvas, Vanilla JS, CSS Grid/RTL, Web Crypto', 'HTML5 Canvas, Vanilla JS, CSS Grid/RTL, Web Crypto', 'ساخت رابط‌های کاربری دوزبانه زیر ۱۰۰ کیلوبایت بدون فریم‌ورک‌های سنگین.', 'Sub-100KB bilingual interfaces and 60fps Canvas games with zero heavy frameworks.', 'Core', 5);

INSERT OR IGNORE INTO projects (id, slug, title_fa, title_en, summary_fa, summary_en, description_fa, description_en, tech_stack, repo_url, live_url, is_featured, sort_order) VALUES
(1, 'packet-hero-portfolio', 'پورتفولیوی پیکسلی + Packet Hero', 'Pixel Portfolio + Packet Hero', 'سایت رزومه دوزبانه با Edge SSR، بازی آرکید ۶۰ فریم و پنل ادمین TOTP.', 'Bilingual Edge-SSR resume site with a 60fps arcade game and TOTP admin panel.', 'یک پروژه اوپن‌سورس با حجم کل زیر ۱۰۰ کیلوبایت که روی Cloudflare Workers و D1 اجرا می‌شود. دارای موتور سئوی کامل، جدول امتیازات ضدتقلب و پنل مدیریت مخفی.', 'An open-source sub-100KB portfolio running on Cloudflare Workers and D1 featuring Edge SSR SEO, anti-tamper arcade leaderboard, and hidden TOTP admin.', '["Cloudflare Workers","D1 SQLite","Vanilla JS","Canvas 2D","Web Crypto"]', 'https://github.com/Ariannocode/resume-mini-game', '', 1, 1),
(2, 'edge-totp-guard', 'ماژول احراز هویت Edge TOTP', 'Edge TOTP Auth Guard', 'پیاده‌سازی خالص RFC 6238 و PBKDF2 با Web Crypto API.', 'Zero-dependency RFC 6238 TOTP & PBKDF2 using native Web Crypto API.', 'کتابخانه سبک احراز هویت دو مرحله‌ای برای محیط‌های Serverless که بدون نیاز به پکیج‌های Node کار می‌کند و در برابر حملات Timing مقاوم است.', 'Serverless-first 2FA module built strictly on standard Web Crypto primitives with constant-time verification and step-replay defense.', '["Web Crypto","HMAC-SHA1","JWT","RFC 6238"]', 'https://github.com/Ariannocode/resume-mini-game', '', 1, 2),
(3, 'bilingual-seo-ssr', 'موتور SSR دوزبانه لبه شبکه', 'Edge Bilingual SSR Engine', 'تولید آنی صفحات فارسی/انگلیسی با hreflang، JSON-LD و llms.txt.', 'Instant FA/EN HTML rendering with hreflang, JSON-LD, and llms.txt.', 'الگوی رندر سمت سرور در لبه شبکه برای دستیابی به امتیاز ۱۰۰ در سئو و دیده شدن در موتورهای جستجوی هوش مصنوعی بدون نیاز به فریم‌ورک.', 'Framework-free server rendering at the edge engineered for 100 Lighthouse SEO and AI search citation readiness.', '["Edge SSR","JSON-LD","hreflang","llms.txt"]', 'https://github.com/Ariannocode/resume-mini-game', '', 0, 3);

INSERT OR IGNORE INTO links (id, platform, label_fa, label_en, url, icon_key, sort_order, is_visible) VALUES
(1, 'github', 'گیت‌هاب (GitHub)', 'GitHub', 'https://github.com/Ariannocode', 'github', 1, 1),
(2, 'telegram', 'تلگرام (Telegram)', 'Telegram', 'https://t.me/Ariannocode', 'telegram', 2, 1),
(3, 'instagram', 'اینستاگرام (Instagram)', 'Instagram', 'https://instagram.com/ariannocode', 'instagram', 3, 1),
(4, 'email', 'ایمیل مستقیم (Email)', 'Direct Email', 'mailto:hello@ariannocode.dev', 'email', 4, 1);

INSERT OR IGNORE INTO scores (id, game_id, player_name, is_anonymous, score, wave_reached, threats_blocked, max_combo, client_lang) VALUES
(1, 'packet-hero', 'Arian_Root', 0, 420, 4, 34, 9, 'en'),
(2, 'packet-hero', 'KernelNinja', 0, 310, 3, 25, 7, 'fa'),
(3, 'packet-hero', 'Anonymous', 1, 180, 2, 16, 4, 'fa');
