import { Post } from "@/src/domain/post/post.entity";
import { PostRepositoryPort } from "@/src/domain/post/post.ports";
import { PostStatus } from "@/src/domain/post/post.status.enum";

export class D1PostRepository implements PostRepositoryPort {

    constructor(private readonly db: D1Database) {}
    public async findAllByOwn(userId: string): Promise<Post[]> {
        const { results } = await this.db
            .prepare(`SELECT * FROM posts WHERE author_id = ? LIMIT 20`)
            .bind(userId)
            .all<D1PostRow>();
        
            return (results ?? []).map((row) => this.mapRowToEntity(row));
    }
    delete(id: string): Promise<void> {
        throw new Error("Method not implemented.");
    }

    public async findById(id: string): Promise<Post | null> {
        const row = await this.db
            .prepare(`SELECT * FROM posts WHERE id = ? LIMIT 1`)
            .bind(id)
            .first<D1PostRow>();

        return row ? this.mapRowToEntity(row): null;
    }

    public async findBySlug(slug: string): Promise<Post | null> {
        const row = await this.db
            .prepare('SELECT * FROM posts WHERE slug = ? LIMIT 1')
            .bind(slug)
            .first<D1PostRow>();

        return row ? this.mapRowToEntity(row): null;
    }

    public async findPublished(limit: number): Promise<Post[]> {
        const { results } = await this.db 
            .prepare(
                `SELECT * FROM posts
                WHERE status = 'PUBLISHED'
                ORDER BY published_at DESC, id DESC
                LIMIT ?`
            )
            .bind(limit)
            .all<D1PostRow>();
        
            return (results ?? []).map((row) => this.mapRowToEntity(row));
    }

    public async save(post: Post, expectedVersion?: number): Promise<void> {
        const p = post.toPrimitives();

        if (expectedVersion === undefined) {
            await this.db
                .prepare(
                    `INSERT INTO posts
                        (id, author_id, title, slug, content_markdown, cover_image_url, status, version, published_at, created_at, updated_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    `
                )
                .bind(
                    p.id,
                    p.authorId,
                    p.title,
                    p.slug,
                    p.contentMarkdown,
                    p.coverImageUrl,
                    p.status,
                    p.version,
                    p.publishedAt,
                    p.createdAt,
                    p.updatedAt
                )
                .run();
            return;
        }

        const result = await this.db
            .prepare(
                `UPDATE posts
                    SET title = ?, slug = ?, content_markdown = ?, cover_image_url = ?,
                    status = ?, version = ?, published_at = ?, updated_at = ?
                WHERE id = ? AND version = ?`
            )
            .bind(
                p.title,
                p.slug,
                p.contentMarkdown,
                p.coverImageUrl,
                p.status,
                p.version,
                p.publishedAt,
                p.updatedAt,
                p.id,
                expectedVersion,
            )
            .run();

        if((result.meta?.changes ?? 0) === 0) {
            throw new Error('CONCURRENCY_CONFLICT: Post was modified by another request.');
        }
    }

    private mapRowToEntity(row: D1PostRow): Post {
        return Post.reconstitute({
            id: row.id,
            authorId: row.author_id,
            title: row.title,
            slug: row.slug,
            contentMarkdown: row.content_markdown,
            coverImageUrl: row.cover_image_url,
            status: row.status as PostStatus,
            version: row.version,
            publishedAt: row.published_at,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        });
    }
  
}