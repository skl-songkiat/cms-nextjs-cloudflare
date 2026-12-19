import { Post } from "@/src/domain/post/post.entity";
import { createAppContainer } from "@/src/infrastructure/container";
import { mapErrorTONextResponse } from "@/src/presentation/http/api-response.helper";
import { requireSessionUser } from "@/src/presentation/http/session.helper";
import { NextResponse } from "vinext/shims/server";

export async function GET(): Promise<NextResponse> {
    try {
        const { getpublishedPostsUseCase } = createAppContainer();
        const { posts, cacheStatus } = await getpublishedPostsUseCase.execute(20);

        return NextResponse.json(posts, {
            status: 200,
            headers: {
                'X-Edge-Cache': cacheStatus,
                'Cache-Control': 'public, max-age=60, s-maxage=300',
            },
        });
    } catch (error) {
        return mapErrorTONextResponse(error);
    }
}

export async function POST(request: Request): Promise<NextResponse> {
    try {
        const cfAccessEmail = request.headers.get('cf-access-authenticated-user-email');
        const authorId = cfAccessEmail ?? (await requireSessionUser(request)).sub;

        const body = (await request.json()) as {
            title: string;
            slug?: string;
            contentMarkdown?: string;
            coverImageUrl?: string | null;
        };

        const { createPostUseCase } = createAppContainer();
        const created = await createPostUseCase.execute({
            authorId: authorId ?? 'local-dev-author',
            title: body.title ?? '',
            slug: body.slug ?? '',
            contentMarkdown: body.contentMarkdown ?? '',
            coverImageUrl: body.coverImageUrl ?? null,
        });

        return NextResponse.json(created, {status: 201 });
    } catch (error) {
        return mapErrorTONextResponse(error);
    }
}