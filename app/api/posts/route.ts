import { Post } from "@/src/domain/post/post.entity";
import { createAppContainer } from "@/src/infrastructure/container";
import { mapErrorTONextResponse } from "@/src/presentation/http/api-response.helper";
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
        const authorEmail = request.headers.get('cf-access-authenticated-user-email');
        if (!authorEmail && process.env.NODE_ENV === 'production') {
            return NextResponse.json({ error: 'Unauthorized' }, {status: 401});
        }

        const body = (await request.json()) as {
            title: string;
            slug?: string;
            contentMarkdown?: string;
            coverImageUrl?: string | null;
        };

        const post = Post.createDraft({
            id: crypto.randomUUID(),
            authorId: authorEmail ?? 'local-dev-author',
            title: body.title ?? '',
            rawSlug: body.slug ?? '',
            contentMarkdown: body.contentMarkdown ?? '',
            coverImageUrl: body.coverImageUrl ?? null,
        });

        const { postRepo } = createAppContainer();
        await postRepo.save(post);

        return NextResponse.json(post.toPrimitives(), {status: 201 });
    } catch (error) {
        return mapErrorTONextResponse(error);
    }
}