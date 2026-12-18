import { createAppContainer } from "@/src/infrastructure/container";
import { mapErrorTONextResponse } from "@/src/presentation/http/api-response.helper";
import { requireSessionUser } from "@/src/presentation/http/session.helper";
import { NextResponse } from "vinext/shims/server";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }): Promise<NextResponse> {

    try {
        const currentUser = await requireSessionUser(request);
        const { id } = await context.params;
        const body = (await request.json()) as { action?: 'APPROVE' | 'REJECT' };
        const { approveUserUseCase } = createAppContainer();
        const result = await approveUserUseCase.execute({
            adminId: currentUser.sub,
            adminRole: currentUser.role,
            targetUserId: id,
            action: body.action === 'REJECT' ? 'REJECT' : 'APPROVE',
        });
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return mapErrorTONextResponse(error);
    }
}