import { createAppContainer } from "@/src/infrastructure/container";
import { mapErrorTONextResponse } from "@/src/presentation/http/api-response.helper";
import { requireSessionUser } from "@/src/presentation/http/session.helper";
import { NextResponse } from "vinext/shims/server";

const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function PATCH(
    request: Request,
    context: { params: Promise<{ id: string}> },
): Promise<NextResponse> {
    try {
        const authorEmail = request.headers.get('cf-access-authenticated-user-email');
        if (!authorEmail && process.env.NODE_ENV === 'production') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await context.params;
        if (!UUID_V4_REGEX.test(id)) {
            return NextResponse.json({ error: 'INVALID_ID: UUID v4 is expected.'}, { status: 400 });
        }

        const { publishPostUseCase } = createAppContainer();
        const result = await publishPostUseCase.execute({ postId: id });

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return mapErrorTONextResponse(error);
    }

}