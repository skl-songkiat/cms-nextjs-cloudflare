import { UserRepositoryPort, UserSummaryRow } from "@/src/domain/user/user.ports";

export class ListUsersUseCase {
    constructor(
        private readonly userRepo: UserRepositoryPort
    ) {}

    public async execute(actorRole: 'AUTHOR' | 'ADMIN'): Promise<UserSummaryRow[]> {
        if (actorRole !== 'ADMIN') {
            throw new Error('FORBIDDEN: Admin role required.');
        }

        return this.userRepo.findAll();
    }
}