export enum UserRole {
    AUTHOR = 'AUTHOR',
    ADMIN = 'ADMIN',
}

export enum UserStatus {
    PENDING = 'PENDING_APPROVAL',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
}

export interface UserProps {
    id: string;
    email: string;
    passwordHash: string;
    displayName: string;
    role: UserRole;
    status: UserStatus;
    approvedBy: string | null;
    approvedAt: string | null;
    createdAt: string;
}

export class User {
    private constructor(
        private readonly id: string,
        private readonly email: string,
        private readonly passwordHash: string,
        private displayName: string,
        private role: UserRole,
        private status: UserStatus,
        private approvedBy: string | null,
        private approvedAt: string | null,
        private readonly createdAt: string,
    ){}

    public static register(params: { id: string; email: string; passwordHash: string; displayName: string; now?: Date}): User {
        const cleanEmail = params.email.trim().toLowerCase();
        if (!cleanEmail.includes('@') || cleanEmail.length > 254) {
            throw new Error('INVALIDE_EMAIL: please provide a valide email address.');
        }

        const cleanName = params.displayName.trim();
        if (cleanName.length < 2 || cleanName.length > 100) {
            throw new Error('INVALIDE_NAME: Display name must be 2-100 characters.');
        }

        return new User(
            params.id,
            cleanEmail,
            params.passwordHash,
            cleanName,
            UserRole.AUTHOR,
            UserStatus.PENDING,
            null,
            null,
            (params.now ?? new Date()).toISOString(),
        );
    }

    public approve(adminId: string, now: Date = new Date()): void {
        if (this.status === UserStatus.APPROVED) return;
        this.status = UserStatus.APPROVED;
        this.approvedBy = adminId;
        this.approvedAt = now.toISOString(); 
    }

    public reject(adminId: string, now: Date = new Date()): void {
        this.status = UserStatus.REJECTED;
        this.approvedBy = adminId;
        this.approvedAt = now.toISOString();
    }

    public assertCanLogin(): void {
        if (this.status === UserStatus.PENDING) {
           throw new Error('ACCOUNT_PENDING_APPROVAL: Your account is pending approval. Please wait for an administrator to approve.');
        }

        if (this.status === UserStatus.REJECTED) {
            throw new Error('ACCOUNT_REJECTED: Your account has been rejected. Please contact support for more information.');
        }
    }

    public getId(): string {
        return this.id;
    }

    public getEmail(): string {
        return this.email;
    }

    public getPasswordHash(): string {
        return this.passwordHash;
    }

    public getRole(): UserRole {
        return this.role;
    }

    public getStatus(): UserStatus {
        return this.status;
    }

    public static reconstitute(props: UserProps): User {
        return new User(
            props.id,
            props.email,
            props.passwordHash,
            props.displayName,
            props.role,
            props.status,
            props.approvedBy,
            props.approvedAt,
            props.createdAt,
        )
    }

    public toPrimitives(): UserProps {
        return {
            id: this.id,
            email: this.email,
            passwordHash: this.passwordHash,
            displayName: this.displayName,
            role: this.role,
            status: this.status,
            approvedBy: this.approvedBy,
            approvedAt: this.approvedAt,
            createdAt: this.createdAt,
        };
    }
}