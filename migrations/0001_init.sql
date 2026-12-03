-- 1. Admin Users (provisioned via `npm run setup`, never committed with real credentials)
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    totp_secret TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    last_totp_step INTEGER NOT NULL DEFAULT -1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    last_login_at TEXT
);

-- 2. Site Profile & SEO Metadata (Singleton id = 1)
CREATE TABLE IF NOT EXISTS site_profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    display_name_fa TEXT NOT NULL,
    display_name_en TEXT NOT NULL,
    headline_fa TEXT NOT NULL,
    headline_en TEXT NOT NULL,
    bio_fa TEXT NOT NULL,
    bio_en TEXT NOT NULL,
    now_status_fa TEXT,
    now_status_en TEXT,
    seo_keywords_fa TEXT,
    seo_keywords_en TEXT,
    active_theme TEXT NOT NULL DEFAULT 'cyber',
    avatar_data TEXT DEFAULT '',
    updated_by INTEGER REFERENCES users(id),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 3. Resume Entries
CREATE TABLE IF NOT EXISTS resume (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    section_type TEXT NOT NULL CHECK (section_type IN ('experience', 'education', 'skill')),
    title_fa TEXT NOT NULL,
    title_en TEXT NOT NULL,
    subtitle_fa TEXT,
    subtitle_en TEXT,
    body_fa TEXT,
    body_en TEXT,
    period_label TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_by INTEGER REFERENCES users(id),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 4. Active Projects (SEO-Friendly Slugs)
CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title_fa TEXT NOT NULL,
    title_en TEXT NOT NULL,
    summary_fa TEXT NOT NULL,
    summary_en TEXT NOT NULL,
    description_fa TEXT NOT NULL,
    description_en TEXT NOT NULL,
    tech_stack TEXT NOT NULL DEFAULT '[]',
    repo_url TEXT,
    live_url TEXT,
    is_featured INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_by INTEGER REFERENCES users(id),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 5. Let's Connect Links (Direct Links Only - No Public Forms)
CREATE TABLE IF NOT EXISTS links (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    platform TEXT NOT NULL,
    label_fa TEXT NOT NULL,
    label_en TEXT NOT NULL,
    url TEXT NOT NULL,
    icon_key TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_visible INTEGER NOT NULL DEFAULT 1,
    updated_by INTEGER REFERENCES users(id),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 6. Packet Hero Leaderboard Scores
CREATE TABLE IF NOT EXISTS scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id TEXT NOT NULL DEFAULT 'packet-hero',
    player_name TEXT NOT NULL DEFAULT 'Anonymous',
    is_anonymous INTEGER NOT NULL DEFAULT 1,
    score INTEGER NOT NULL,
    wave_reached INTEGER NOT NULL DEFAULT 1,
    threats_blocked INTEGER NOT NULL DEFAULT 0,
    max_combo INTEGER NOT NULL DEFAULT 0,
    client_lang TEXT NOT NULL DEFAULT 'fa',
    device_hash TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 7. Privacy-Preserving Visit Stats
CREATE TABLE IF NOT EXISTS visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    path TEXT NOT NULL,
    lang TEXT NOT NULL,
    country_code TEXT,
    device_type TEXT,
    visitor_hash TEXT NOT NULL,
    visited_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 8. Security Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    action TEXT NOT NULL,
    target_table TEXT,
    target_id INTEGER,
    status TEXT NOT NULL,
    ip_address TEXT,
    details TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 9. Single-Use Game Session Nonces (Prevents Score Replay Without Burning KV Quota)
CREATE TABLE IF NOT EXISTS game_nonces (
    nonce TEXT PRIMARY KEY,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Performance & Free-Tier Read Optimization Indexes
CREATE INDEX IF NOT EXISTS idx_scores_leaderboard ON scores(game_id, score DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scores_device ON scores(game_id, device_hash);
CREATE INDEX IF NOT EXISTS idx_visits_date_path ON visits(visited_at, path, lang);
CREATE INDEX IF NOT EXISTS idx_projects_sort ON projects(sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_resume_sort ON resume(section_type, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_links_sort ON links(is_visible, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_audit_recent ON audit_logs(created_at DESC);
