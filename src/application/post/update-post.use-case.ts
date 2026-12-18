import { EdgeCachePort, PostRepositoryPort } from "@/src/domain/post/post.ports";
import { PostProps } from "@/src/domain/post/post.props.interface";

export interface UpdatePostPayload {
    title?: string;
    contentMarkdown?: string;
    coverImageUrl?: string | null;
    publishNow?: boolean;
}

export interface UpdatePostInput extends UpdatePostPayload {
    postId: string;
    actorId: string;
    actorRole: 'AUTHOR' | 'ADMIN';
}

export class UpdatePostUseCase {
    constructor(
        private readonly postRepo: PostRepositoryPort,
        private readonly edgeCache: EdgeCachePort,
    ) {}

    public async execute(input: UpdatePostInput): Promise<PostProps> {
        const post = await this.postRepo.findById(input.postId);
        if (!post) {
            throw new Error(`POST_NOT_FOUND: Post "${input.postId}" was not found.`);
        }

        const snapshot = post.toPrimitives();
        if (snapshot.authorId !== input.actorId && input.actorRole !== 'ADMIN') {
            throw new Error('FORBIDDEN: You can only edit your own posts.');
        }

        const previousVersion = post.getVersion();
        post.updateContent(
            input.title ?? snapshot.title,
            input.contentMarkdown ?? snapshot.contentMarkdown,
            input.coverImageUrl,
        );

        if (input.publishNow) {
            post.publish(new Date());
        }

        await this.postRepo.save(post, previousVersion);
        await this.edgeCache.purgePostCache(post.getSlug());
        return post.toPrimitives();
    }
}