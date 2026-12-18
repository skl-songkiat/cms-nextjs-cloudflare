import { User, UserRole, UserStatus } from "@/src/domain/user/user.entity";
import { UserRepositoryPort, UserSummaryRow } from "@/src/domain/user/user.ports";

interface D1UserRow {
    id: string;
    email: string;
    password_hash: string;
    display_name: string;
    role: string;
    status: string;
    approved_by: string|null;
    approved_at: string|null;
    created_at: string;
}

export class D1UserRepository implements UserRepositoryPort {
    constructor(
        private readonly db: D1Database
    ) {}

    public async findById(id: string): Promise<User | null> {
        const row = await this.db
            .prepare('SELECT * FROM users WHERE id = ? LIMIT 1')
            .bind(id)
            .first<D1UserRow>();
        return row ? this.mapRowToEntity(row) : null;    
    }

    public async findByEmail(email: string): Promise<User | null> {
        const row = await this.db
            .prepare('SELECT * FROM users WHERE email = ? LIMIT 1')
            .bind(email.trim().toLowerCase())
            .first<D1UserRow>();
        return row ? this.mapRowToEntity(row) : null;
    }

    public async findAll(): Promise<D1UserRow[]> {
        const { results } = await this.db
            .prepare('SELECT id, email, display_name, role, status, approved_by, approved_at, created_at FROM users ORDER BY created_at DESC')
            .all<D1UserRow>();
        return results ?? [];    
    }
    
    public async save(user: User): Promise<void> {
        const u = user.toPrimitives();
        await this.db
            .prepare(`INSERT INTO users (
                id, 
                email, 
                password_hash, 
                display_name, 
                role, 
                status, 
                approved_by, 
                approved_at, 
                created_at,
                )<br> 
                VALUE (?, ?, ?, ?, ?, ?, ?, ?, ?)<br> 
                ON CONFLICT(id) DO UPDATE SET<br>
                display_name = excluded.display_name, <br>
                role = excluded.role, <br>
                status = excluded.status, <br>
                approved_by = excluded.approved_by, <br>
                approved_at = excluded.approved_at`,)
                .bind(
                    u.id,
                    u.email,
                    u.passwordHash,
                    u.displayName,
                    u.role,
                    u.status,
                    u.approvedBy,
                    u.approvedAt,
                    u.createdAt,
                )
                .run();
    }

    private mapRowToEntity(row: D1UserRow) : User {
        return User.reconstitute({
            id: row.id,
            email: row.email,
            passwordHash: row.password_hash,
            displayName: row.display_name,
            role: row.role as UserRole,
            status: row.status as UserStatus,
            approvedBy: row.approved_by,
            approvedAt: row.approved_at,
            createdAt: row.created_at,
        })
    }
    
}