import { EdgeCachePort, PostRepositoryPort } from "@/src/domain/post/post.ports";
import { PostProps } from "@/src/domain/post/post.props.interface";
import { CACHE_KEYS } from "@/src/infrastructure/storage/kv-edge-cache.adapter";

const PUBLISHED_LIST_TTL_SECONDS = 300;

export class GetPublishedPostUseCase {
    constructor (
        private readonly postRepo: PostRepositoryPort,
        private readonly edgeCache: EdgeCachePort,
    ) {}

    public async execute(limit=20): Promise<{ posts: PostProps[]; cacheStatus: 'HIT' | 'MISS' }> {
        const cached = await this.edgeCache.getJson<PostProps[]>(CACHE_KEYS.publishedList);
        if (cached !== null) {
            return { posts: cached.slice(0, limit), cacheStatus: 'HIT' };
        }

        const entities = await this.postRepo.findPublished(limit);
        const posts = entities.map((post) => post.toPrimitives());
        
        await this.edgeCache.setJson(CACHE_KEYS.publishedList, posts, PUBLISHED_LIST_TTL_SECONDS);
        return { posts, cacheStatus: 'MISS' }
    } 
}