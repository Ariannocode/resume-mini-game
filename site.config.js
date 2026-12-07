export const THEME_PALETTES = {
  cyber: {
    id: 'cyber',
    label: 'Cyber Dark (Default)',
    bg: '#0D111A',
    surface: '#171C28',
    border: '#2A3244',
    primary: '#68F2A5',
    secondary: '#76E4F7',
    ink: '#F3F6FA',
    muted: '#93A1B8',
    danger: '#F05252'
  },
  amber: {
    id: 'amber',
    label: 'Retro CRT Amber',
    bg: '#0B0906',
    surface: '#17130C',
    border: '#3A2E1B',
    primary: '#FFB000',
    secondary: '#FFE082',
    ink: '#FFF6E0',
    muted: '#B59B6B',
    danger: '#FF5E4D'
  },
  handheld: {
    id: 'handheld',
    label: 'Classic Handheld (DMG)',
    bg: '#0E1911',
    surface: '#16261A',
    border: '#2D4B33',
    primary: '#9BBC0F',
    secondary: '#CADC9F',
    ink: '#EBF5DF',
    muted: '#8BAC6F',
    danger: '#F06A52'
  },
  sakura: {
    id: 'sakura',
    label: 'Midnight Sakura Arcade',
    bg: '#130D1A',
    surface: '#1E1529',
    border: '#3A2750',
    primary: '#FF6B9D',
    secondary: '#C084FC',
    ink: '#FAF5FF',
    muted: '#B39BC8',
    danger: '#FB7185'
  }
};

export const SITE_CONFIG = {
  repoUrl: 'https://github.com/Ariannocode/resume-mini-game',
  defaultLang: 'fa',
  supportedLangs: ['fa', 'en'],
  themes: Object.keys(THEME_PALETTES),
  themePalettes: THEME_PALETTES,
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
