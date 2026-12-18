import { createAppContainer } from "@/src/infrastructure/container";
import { mapErrorTONextResponse } from "@/src/presentation/http/api-response.helper";
import { NextResponse } from "vinext/shims/server";

export async function POST(request: Request): Promise<NextResponse> {
    try {
        const body = (await request.json()) as { email?: string; password?: string; };
        const { loginUserUseCase } = createAppContainer();
        const { id, email, role, token} = await loginUserUseCase.execute({
            email: body.email ?? '',
            password: body.password ?? '',
        });
        
        const res = NextResponse.json({ id, email, role }, { status: 200 });
        res.cookies.set('cms_session', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 604800,
        });
        return res;
    } catch (error) {
        return mapErrorTONextResponse(error);
    }
}