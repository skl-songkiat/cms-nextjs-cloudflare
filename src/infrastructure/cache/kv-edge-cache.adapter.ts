import { CACHE_KEYS, EdgeCachePort } from "@/src/domain/post/post.ports";
export { CACHE_KEYS };

export class KvEdgeCacheAdapter implements EdgeCachePort {

    constructor (private readonly kv: KVNamespace) {}

    public async getJson<T>(key: string): Promise<T | null> {
        return this.kv.get<T>(key, 'json');
    }
    
    public async setJson<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
        await this.kv.put(key, JSON.stringify(value), { expirationTtl: ttlSeconds});
    }

    public async purgePostCache(slug: string): Promise<void> {
        await Promise.all([
            this.kv.delete(CACHE_KEYS.publishedList),
            this.kv.delete(CACHE_KEYS.postBySlug(slug)),
        ]);
    }

}