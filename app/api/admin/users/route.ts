import { createAppContainer } from "@/src/infrastructure/container";
import { mapErrorTONextResponse } from "@/src/presentation/http/api-response.helper";
import { requireSessionUser } from "@/src/presentation/http/session.helper";
import { NextResponse } from "vinext/shims/server";

export async function GET(request: Request): Promise<NextResponse> {
    try {
        const currentUser = await requireSessionUser(request);
        const { listUsersUseCase } = createAppContainer();
        const users = await listUsersUseCase.execute(currentUser.role);
        return NextResponse.json(users, {status: 200 });
    } catch (error) {
        return mapErrorTONextResponse(error);
    }
}