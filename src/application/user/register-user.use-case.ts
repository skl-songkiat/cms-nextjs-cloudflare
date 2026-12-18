import { User, UserStatus } from "@/src/domain/user/user.entity";
import { PasswordHasherPort, UserRepositoryPort } from "@/src/domain/user/user.ports";

export interface RegisterUserInput {
    email: string;
    password: string;
    displayName: string;
}

export interface RegisterUserOutput {
    id: string;
    email: string;
    status: UserStatus;
    message: string;
}

export class RegisterUserUseCase {
    constructor (
        private readonly userRepo: UserRepositoryPort,
        private readonly passwordHasher: PasswordHasherPort,
    ) {}

    public async execute(input: RegisterUserInput): Promise<RegisterUserOutput> {
        const cleanEmail = input.email.trim().toLowerCase();
        const existing = await this.userRepo.findByEmail(cleanEmail);
        if (existing) {
            throw new Error('EMAIL_ALREADY_EXISTS: this email is already registered.');
        }

        const passwordHash = await this.passwordHasher.hash(input.password);
        const user = User.register({
            id: crypto.randomUUID(),
            email: cleanEmail,
            passwordHash,
            displayName: input.displayName,
        });

        await this.userRepo.save(user);
        return {
            id: user.getId(),
            email: user.getEmail(),
            status: user.getStatus(),
            message: 'registerd succeed, please waiting admin approve.'
        }
    }
}