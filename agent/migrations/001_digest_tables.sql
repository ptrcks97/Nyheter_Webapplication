CREATE TABLE IF NOT EXISTS digest_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    digest_date TEXT NOT NULL,
    created_at TEXT NOT NULL,
    output_file TEXT NOT NULL,
    article_count INTEGER NOT NULL,
    model TEXT,
    status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS digest_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    digest_run_id INTEGER NOT NULL,
    article_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    source TEXT,
    score REAL,
    summary TEXT,
    reason TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (digest_run_id) REFERENCES digest_runs(id)
);

CREATE INDEX IF NOT EXISTS idx_digest_runs_digest_date
ON digest_runs(digest_date);

CREATE INDEX IF NOT EXISTS idx_digest_items_article_id
ON digest_items(article_id);
