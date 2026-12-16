-- สร้างตาราง posts บน Cloudflare D1 (SQLite)
CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    author_id TEXT NOT NULL,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    content_markdown TEXT NOT NULL,
    cover_image_url TEXT,
    status TEXT NOT NULL CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    version INTEGER NOT NULL DEFAULT 1,
    published_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

-- สร้าง Partial Composite Index เฉพาะบทความ PUBLISHED เพื่อลดจำนวน Rows Scanned (ประหยัดโควต้า D1 ฟรี)
CREATE INDEX IF NOT EXISTS idx_posts_published_feed
    ON posts (published_at DESC, id DESC)
    WHERE status = 'PUBLISHED';
