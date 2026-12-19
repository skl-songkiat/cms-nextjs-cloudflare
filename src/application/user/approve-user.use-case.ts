import { UserStatus } from "@/src/domain/user/user.entity";
import { UserRepositoryPort } from "@/src/domain/user/user.ports";

export interface ApproveUserInput {
    adminId: string;
    adminRole: 'AUTHOR' | 'ADMIN';
    targetUserId: string;
    action: 'APPROVE' | 'REJECT';
}

export interface ApproveUserOutput {
    id: string;
    email: string;
    status: UserStatus;
}

export class ApproveUserUseCase {
    constructor(private readonly userRepo: UserRepositoryPort) {}

    public async execute(input: ApproveUserInput): Promise<ApproveUserOutput> {
        if (input.adminRole !== 'ADMIN') {
            throw new Error('FORBIDDEN: Admin role required.');
        }

        const targetUser = await this.userRepo.findById(input.targetUserId);
        if (!targetUser) {
            throw new Error('USER_NOT_FOUND: Target user was not found.');
        }

        if (input.action === 'REJECT') {
            targetUser.reject(input.adminId);
        } else {
            targetUser.approve(input.adminId);
        }

        await this.userRepo.save(targetUser);
        return {
            id: targetUser.getId(),
            email: targetUser.getEmail(),
            status: targetUser.getStatus(),
        };
    }
}
