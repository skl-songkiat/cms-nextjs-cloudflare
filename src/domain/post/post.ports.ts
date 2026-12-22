import { Post } from "./post.entity";

export interface UploadFileInput {
    bytes: ArrayBuffer;
    mimeType: string;
    folder: string;
}

export interface UploadedMedia {
    objectKey: string;
    publicUrl: string;
}

export interface PostRepositoryPort {
    findAllByOwn(userId: string): Promise<Post[]>;
    findById(id: string): Promise<Post | null>;
    findBySlug(slug: string): Promise<Post | null>;
    findPublished(limit: number): Promise<Post[]>;
    save(post: Post, expectedVersion?: number): Promise<void>;
    delete(id: string): Promise<void>;
}

export interface MediaStoragePort {
    uploadImage(file: UploadFileInput): Promise<UploadedMedia>;
    deleteObject(key: string): Promise<void>;
}

export interface EdgeCachePort {
    getJson<T>(key: string): Promise<T | null>;
    setJson<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
    purgePostCache(slug: string): Promise<void>; 
}

export const CACHE_KEYS = {
    publishedList: 'cache:posts:published:v1',
    postBySlug: (slug: string) => `cache:posts:slug:${slug}:v1`,
    postAllByUser: (userId: string) => `cache:ports:all:${userId}:v1`,
}