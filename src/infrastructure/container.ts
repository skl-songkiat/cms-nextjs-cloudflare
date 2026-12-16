import { env } from "cloudflare:workers";
import { D1PostRepository } from "./persistence/d1-post.repository";
import { KvEdgeCacheAdapter } from "./storage/kv-edge-cache.adapter";
import { R2MediaAdapter } from "./storage/r2-media.adapter";
import { PublishPostUseCase } from "../application/post/publish-post.use-case";
import { GetPublishedPostUseCase } from "../application/post/get-publishd-post.use-case";

interface CloudflareAppEnv {
    DB: D1Database;
    MEDIA_BUCKET: R2Bucket;
    BLOG_CACHE: KVNamespace;
    R2_PUBLIC_URL: string;
}

export function createAppContainer() {
    const cfEnv = env as unknown as CloudflareAppEnv;

    const postRepo = new D1PostRepository(cfEnv.DB);
    const mediaStorage = new R2MediaAdapter(cfEnv.MEDIA_BUCKET, cfEnv.R2_PUBLIC_URL);
    const edgeCache = new KvEdgeCacheAdapter(cfEnv.BLOG_CACHE);

    return {
        postRepo,
        mediaStorage,
        edgeCache,
        publishPostUseCase: new PublishPostUseCase(postRepo, edgeCache),
        getpublishedPostsUseCase: new GetPublishedPostUseCase(postRepo, edgeCache),
    }
}