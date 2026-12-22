import { CACHE_KEYS, EdgeCachePort, PostRepositoryPort } from "@/src/domain/post/post.ports";
import { PostProps } from "@/src/domain/post/post.props.interface";
import { AuthTokenPayload, CurrenUserProviderPort } from "@/src/domain/user/user.ports";

const All_LIST_TTL_SECONDS = 300;

export type SessionUserView = Pick<AuthTokenPayload, "sub" | "email" | "role">;

export interface GetAllPostOutput {
    user: SessionUserView;
    posts: PostProps[];
    cacheStatus: "HIT" | "MISS";
}

export class GetAllPostUseCase {
    constructor (
        private readonly postRepo: PostRepositoryPort,
        private readonly edgeCache: EdgeCachePort,
        private readonly currentUserProvider: CurrenUserProviderPort,
    ) {}

    public async execute(): Promise<GetAllPostOutput> {
        const session = await this.currentUserProvider.getCurrentUser();
        const user: SessionUserView = {
            sub: session.sub,
            email: session.email,
            role: session.role,
        }

        const cacheKey = CACHE_KEYS.postAllByUser(user.sub);
        const cached = await this.edgeCache.getJson<PostProps[]>(cacheKey);
        if (cached !== null) {
            return { user, posts: cached.slice(0, 20), cacheStatus: 'HIT' };
        }

        const entities = await this.postRepo.findAllByOwn(user.sub);
        const posts = entities.map((post) => post.toPrimitives());
        
        await this.edgeCache.setJson(cacheKey, posts, All_LIST_TTL_SECONDS);
        return { user, posts, cacheStatus: 'MISS' }
    } 
}