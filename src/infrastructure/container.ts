import { env } from "cloudflare:workers";
import { D1PostRepository } from "./persistence/d1-post.repository";
import { KvEdgeCacheAdapter } from "./cache/kv-edge-cache.adapter";
import { R2MediaAdapter } from "./storage/r2-media.adapter";
import { PublishPostUseCase } from "../application/post/publish-post.use-case";
import { GetPublishedPostUseCase } from "../application/post/get-publishd-post.use-case";
import { RegisterUserUseCase } from "../application/user/register-user.use-case";
import { LoginUserUseCase } from "../application/user/login-user.use-case";
import { ApproveUserUseCase } from "../application/user/approve-user.use-case";
import { CryptoAuthAdapter } from "./auth/crypto-auth.adapter";
import { D1UserRepository } from "./persistence/d1-user.repository";
import { CreatePostUseCase } from "../application/post/create-post.use-case";
import { GetPostBySlugUseCase } from "../application/post/get-post-by-slug.use-case";
import { GetPostForEditUseCase } from "../application/post/get-post-for-edit.use-case";
import { UpdatePostUseCase } from "../application/post/update-post.use-case";
import { UploadCoverMediaUseCase } from "../application/post/upload-cover-media.use-case";
import { ListUsersUseCase } from "../application/user/list-users.use-case";
import { GetAllPostUseCase } from "../application/post/get-all-post.use-case";
import { CookieSessionUserProvider } from "./auth/cookie-session-user.provider";

interface CloudflareAppEnv {
    DB: D1Database;
    MEDIA_BUCKET: R2Bucket;
    BLOG_CACHE: KVNamespace;
    R2_PUBLIC_URL: string;
    JWT_SECRET: string;
}

export function createAppContainer() {
    const cfEnv = env as unknown as CloudflareAppEnv;

    const postRepo = new D1PostRepository(cfEnv.DB);
    const mediaStorage = new R2MediaAdapter(cfEnv.MEDIA_BUCKET, cfEnv.R2_PUBLIC_URL);
    const edgeCache = new KvEdgeCacheAdapter(cfEnv.BLOG_CACHE);
    const userRepo = new D1UserRepository(cfEnv.DB);
    const authService = new CryptoAuthAdapter(cfEnv.JWT_SECRET);
    const currentUserProvider = new CookieSessionUserProvider(authService);

    return {
        postRepo,
        mediaStorage,
        edgeCache,
        userRepo,
        publishPostUseCase: new PublishPostUseCase(postRepo, edgeCache),
        getpublishedPostsUseCase: new GetPublishedPostUseCase(postRepo, edgeCache),
        registerUserUseCase: new RegisterUserUseCase(userRepo, authService),
        loginUserUseCase: new LoginUserUseCase(userRepo, authService, authService),
        approveUserUseCase: new ApproveUserUseCase(userRepo),
        createPostUseCase: new CreatePostUseCase(postRepo),
        getPostBySlugUseCase: new GetPostBySlugUseCase(postRepo, edgeCache),
        getPostForEditUseCase: new GetPostForEditUseCase(postRepo),
        updatePostUseCase: new UpdatePostUseCase(postRepo, edgeCache),
        uploadCoverMediaUseCase: new UploadCoverMediaUseCase(mediaStorage),
        listUsersUseCase: new ListUsersUseCase(userRepo),
        getPostAllUseCase: new GetAllPostUseCase(postRepo, edgeCache, currentUserProvider),
    }
}