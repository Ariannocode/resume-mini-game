-- 10. Bilingual Spoken Languages Table
CREATE TABLE IF NOT EXISTS languages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL,
    name_fa TEXT NOT NULL,
    name_en TEXT NOT NULL,
    level_fa TEXT NOT NULL,
    level_en TEXT NOT NULL,
    proficiency INTEGER NOT NULL DEFAULT 100 CHECK (proficiency BETWEEN 0 AND 100),
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_by INTEGER REFERENCES users(id),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_languages_sort ON languages (sort_order ASC, id ASC);

INSERT OR IGNORE INTO languages (id, code, name_fa, name_en, level_fa, level_en, proficiency, sort_order) VALUES
(1, 'fa', 'فارسی', 'Persian (Farsi)', 'زبان مادری', 'Native', 100, 1),
(2, 'en', 'انگلیسی', 'English', 'مسلط (حرفه‌ای / C1)', 'Fluent (Professional / C1)', 85, 2);
