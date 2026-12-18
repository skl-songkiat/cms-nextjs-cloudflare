import { EdgeCachePort, PostRepositoryPort } from "@/src/domain/post/post.ports";
import { PostStatus } from "@/src/domain/post/post.status.enum";

export interface PublishPostInput {
    postId: string;
}

export interface PublishPostOutput {
    id: string;
    slug: string;
    status: PostStatus;
    publishedAt: string;
    edgeCachePurged: boolean;
}

export class PublishPostUseCase {
    constructor (
        private readonly postRepo: PostRepositoryPort,
        private readonly edgeCache: EdgeCachePort,
    ) {}

    public async execute(input: PublishPostInput): Promise<PublishPostOutput> {
        const post = await this.postRepo.findById(input.postId);
        if (!post) {
            throw new Error(`POST_NOT_FOUND: Post "${input.postId}" was not found.`);
        }

        const previousVersion = post.getVersion();

        post.publish(new Date());

        await this.postRepo.save(post, previousVersion);

        const edgeCachePurged = await this.safePurgeCache(post.getSlug());

        const snapshot = post.toPrimitives();

        return {
            id: snapshot.id,
            slug: snapshot.slug,
            status: snapshot.status,
            publishedAt: snapshot.publishedAt ?? new Date().toISOString(),
            edgeCachePurged,
        };
    }

    private async safePurgeCache(slug: string): Promise<boolean> {
        try {
            await this.edgeCache.purgePostCache(slug);
            return true;
        } catch (error) {
            console.warn(`[PublishPostUseCase] KV cache purge failed for slug=${slug}:`, error);
            return false;
        }
    }
}
