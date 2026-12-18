import { createAppContainer } from "@/src/infrastructure/container";
import { mapErrorTONextResponse } from "@/src/presentation/http/api-response.helper";
import { requireSessionUser } from "@/src/presentation/http/session.helper";
import { NextResponse } from "vinext/shims/server";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }): Promise<NextResponse> {
    try {
        const currentUser = await requireSessionUser(request);
        const { id } = await context.params;
        const { getPostForEditUseCase } = createAppContainer();
        const post = await getPostForEditUseCase.execute({
            postId: id,
            actorId: currentUser.sub,
            actorRole: currentUser.role,
        });
        return NextResponse.json(post, { status: 200 });
    } catch (error) {
        return mapErrorTONextResponse(error);
    }
}

export async function PATCH(request: Request, context: {params: Promise<{ id: string }> }): Promise<NextResponse> {
    try {
        const currentUser = await requireSessionUser(request);
        const { id } = await context.params;
        const body = (await request.json()) as { title?: string; contentMarkdown?: string; coverImageUrl?: string | null; publishNow?: boolean };
        
        const { updatePostUseCase } = createAppContainer();
        const updated = await updatePostUseCase.execute({
            postId: id,
            actorId: currentUser.sub,
            actorRole: currentUser.role,
            ...body,
        })
        
        return NextResponse.json(updated, { status: 200 });
    } catch (error) {
        return mapErrorTONextResponse(error);
    }
}