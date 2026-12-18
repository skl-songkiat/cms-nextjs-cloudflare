import { CACHE_KEYS, EdgeCachePort, PostRepositoryPort } from "@/src/domain/post/post.ports";
import { PostProps } from "@/src/domain/post/post.props.interface";
import { PostStatus } from "@/src/domain/post/post.status.enum";

const POST_DETAIL_TTL_SECONDS = 300;

export class GetPostBySlugUseCase {
    constructor(
        private readonly postRepo: PostRepositoryPort,
        private readonly edgeCache: EdgeCachePort,
    ){}

    public async execute(slug: string): Promise<PostProps | null> {
        const cacheKey = CACHE_KEYS.postBySlug(slug);
        const cached = await this.edgeCache.getJson<PostProps>(cacheKey);
        if (cached !== null) {
            return cached;
        }

        const post = await this.postRepo.findBySlug(slug);
        if (!post || post.toPrimitives().status !== PostStatus.PUBLISHED) {
            return null;
        }

        const snapshot = post.toPrimitives();
        await this.edgeCache.setJson(cacheKey, snapshot, POST_DETAIL_TTL_SECONDS);
        return snapshot;
    } 
}