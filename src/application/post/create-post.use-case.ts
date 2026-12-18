import { Post } from "@/src/domain/post/post.entity";
import { PostRepositoryPort } from "@/src/domain/post/post.ports";
import { PostProps } from "@/src/domain/post/post.props.interface";

export interface CreatePostInput {
    authorId: string;
    title: string;
    slug: string;
    contentMarkdown: string;
    coverImageUrl?: string | null;
}

export class CreatePostUseCase {
    constructor(private readonly postRepo: PostRepositoryPort) {}

    public async execute(input: CreatePostInput): Promise<PostProps> {
        const post = Post.createDraft({
            id: crypto.randomUUID(),
            authorId: input.authorId,
            title: input.title,
            rawSlug: input.slug,
            contentMarkdown: input.contentMarkdown,
            coverImageUrl: input.coverImageUrl ?? null,
        });
        await this.postRepo.save(post);
        return post.toPrimitives();
    }
}