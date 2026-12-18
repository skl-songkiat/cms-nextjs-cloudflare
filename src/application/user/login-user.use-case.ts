import { UserRole } from "@/src/domain/user/user.entity";
import { PasswordHasherPort, TokenServicePort, UserRepositoryPort } from "@/src/domain/user/user.ports";

export interface LoginUserInput {
    email: string;
    password: string;
}

export interface LoginUserOutput {
    id: string;
    email: string;
    role: UserRole;
    token: string;
}

export class LoginUserUseCase {
    constructor (
        private readonly userRepo: UserRepositoryPort,
        private readonly passeordHasher: PasswordHasherPort,
        private readonly tokenService: TokenServicePort,
    ){}

    public async execute(input: LoginUserInput): Promise<LoginUserOutput> {
        const cleanEmail = input.email.trim().toLocaleLowerCase();
        const user = await this.userRepo.findByEmail(cleanEmail);
        const isPasswordValid = user ? await this.passeordHasher.verify(input.password, user.getPasswordHash()) : false;

        if (!user || !isPasswordValid) {
            throw new Error('INVALID_CREDENTIALS: Invalid email or password.');
        }

        user.assertCanLogin();

        const token = await this.tokenService.sign({
            sub: user.getId(),
            email: user.getEmail(),
            role: user.getRole(),
        });

        return {
            id: user.getId(),
            email: user.getEmail(),
            role: user.getRole(),
            token,
        };
    }
}