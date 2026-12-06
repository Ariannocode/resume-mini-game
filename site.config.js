export const SITE_CONFIG = {
  repoUrl: 'https://github.com/Ariannocode/resume-mini-game',
  defaultLang: 'fa',
  supportedLangs: ['fa', 'en'],
  themes: ['cyber'],
  defaultTheme: 'cyber',
  gameId: 'bug-ninja',
  gameTitle: {
    fa: 'باگ نینجا // نبرد با خطاها',
    en: 'Bug Ninja // Slice the Bugs'
  },
  fallbackProfile: {
    display_name_fa: 'آرین ناصری',
    display_name_en: 'Arian Naseri',
    headline_fa: 'توسعه‌دهنده بک‌اند | Python، Django و طراحی API',
    headline_en: 'Backend Developer | Python, Django & API Design',
    bio_fa: 'توسعه‌دهنده بک‌اند و معمار سرویس‌های وب هستم که سیستم‌هایی سریع، مقاوم و آماده فشار واقعی پروداکشن می‌سازم — از APIهای پرترافیک Python/Django و Laravel گرفته تا سرویس‌های بدون فریم‌ورک روی Cloudflare Workers در لبه شبکه.\n\nتجربه طراحی موتورهای کشف مکان‌محور با Spatial Grid و حذف کوئری‌های N+1 با کش Redis، انتقال پردازش‌های سنگین تصویر به صف‌های پس‌زمینه Celery، پیام‌رسانی بلادرنگ با WebSocket، همگام‌سازی موجودی فروشگاه با ERP و پیاده‌سازی سامانه‌های Serverless تلگرام و NFC با امنیت PBKDF2 و TOTP و پشتیبانی بومی تاریخ شمسی و RTL را در کارنامه دارم.',
    bio_en: 'I am a backend-focused software engineer who designs fast, resilient web systems built for real-world production pressure — from high-concurrency Python/Django and Laravel APIs to zero-framework Cloudflare Workers running at the edge.\n\nI have architected spatial-grid discovery engines that eliminate N+1 bottlenecks with Redis caching, offloaded heavy media verification to background queues, built real-time WebSocket chat with presence tracking, synced retail inventories with external ERPs using sandboxed payment drivers, and shipped serverless Telegram and NFC platforms hardened with PBKDF2, RFC 6238 TOTP, and Jalali-native workflows.',
    now_status_fa: 'دانشجوی مهندسی کامپیوتر در دانشگاه آزاد شیراز — توسعه پروژه‌های مستقل نرم‌افزاری',
    now_status_en: 'Computer Engineering student at Islamic Azad University (Shiraz) — building independent software',
    seo_keywords_fa: 'آرین ناصری, توسعه‌دهنده بک‌اند, Python, Django, طراحی API, شیراز, Cloudflare Workers, Bug Ninja',
    seo_keywords_en: 'Arian Naseri, Backend Developer, Python, Django, REST API, Shiraz, Cloudflare Workers, Bug Ninja',
    active_theme: 'cyber'
  },
  fallbackLanguages: [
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
      level_fa: 'مسلط (حرفه‌ای / C1)',
      level_en: 'Fluent (Professional / C1)',
      proficiency: 85,
      sort_order: 2
    }
  ]
};
