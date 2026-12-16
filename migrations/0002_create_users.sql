-- สร้างตาราง users รองรับสถานะรออนุมัติ (PENDING_APPROVAL -> APPROVED / REJECTED)
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    display_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('AUTHOR', 'ADMIN')),
    status TEXT NOT NULL CHECK (status IN ('PENDING_APPROVAL', 'APPROVED', 'REJECTED')),
    approved_by TEXT,
    approved_at TEXT,
    created_at TEXT NOT NULL
);

-- สร้าง Index เพื่อเร่งความเร็วหน้า Admin ดึงรายชื่อผู้สมัครที่รออนุมัติ
CREATE INDEX IF NOT EXISTS idx_users_status_created
    ON users (status, created_at DESC);
