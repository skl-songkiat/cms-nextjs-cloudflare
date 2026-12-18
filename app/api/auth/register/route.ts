import { RegisterUserUseCase } from "@/src/application/user/register-user.use-case";
import { createAppContainer } from "@/src/infrastructure/container";
import { mapErrorTONextResponse } from "@/src/presentation/http/api-response.helper";
import { NextResponse } from "vinext/shims/server";

export async function POST(request: Request): Promise<NextResponse> {
    try {
        const body = (await request.json()) as { email?: string; password?: string; displayName?: string };
        const { registerUserUseCase } = createAppContainer();
        const result = await registerUserUseCase.execute({
            email: body.email ?? '',
            password: body.password ?? '',
            displayName: body.displayName ?? '',
        });
        return NextResponse.json(result, { status: 201 });
    } catch (error) {
        return mapErrorTONextResponse(error);
    }
}