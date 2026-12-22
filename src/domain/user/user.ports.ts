import { User } from "./user.entity";

export interface UserSummaryRow {
    id: string;
    email: string;
    display_name: string;
    role: string;
    status: string;
    approved_by: string | null;
    approved_at: string | null;
    created_at: string;
}

export interface AuthTokenPayload {
    sub: string;
    email: string;
    role: 'AUTHOR' | 'ADMIN';
    exp: number;
}

export interface UserRepositoryPort {
    findById(id: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    findAll(): Promise<UserSummaryRow[]>;
    save(user: User): Promise<void>;
}

export interface CurrenUserProviderPort {
    getCurrentUser(): Promise<AuthTokenPayload>;
}

export interface PasswordHasherPort {
    hash(plainPassword: string): Promise<string>;
    verify(plainPassword: string, storedHash: string): Promise<boolean>;
}

export interface TokenServicePort {
    sign(payload: Omit<AuthTokenPayload, 'exp'>): Promise<string>;
    verifyToken(token: string): Promise<AuthTokenPayload | null>;
}