import { CreateDraftParams } from "./create.draft.params.interface";
import { PostProps } from "./post.props.interface";
import { PostStatus } from "./post.status.enum";
import { Slug } from "./slug.value-object";

export class Post {

    private constructor(
        private readonly id: string,
        private readonly authorId: string,
        private title: string,
        private slug: Slug,
        private contentMarkdown: string,
        private coverImageUrl: string | null,
        private status: PostStatus,
        private version: number,
        private publishedAt: string | null,
        private readonly createdAt: string,
        private updatedAt: string,
    ) {}

    public static createDraft(params: CreateDraftParams): Post {
        const cleanTitle = params.title.trim();

        if (cleanTitle.length < 5 || cleanTitle.length > 200) {
            throw new Error('INVALID_TITLE: Title must be between 5 and 200 characters.');
        }

        const nowIso = (params.now ?? new Date()).toISOString();

        const slugVo = Slug.create(params.rawSlug);

        return new Post(
            params.id,
            params.authorId,
            cleanTitle,
            slugVo,
            params.contentMarkdown,
            params.coverImageUrl ?? null,
            PostStatus.DRAFT,
            1,
            null,
            nowIso,
            nowIso,
        );
    }

    public static reconstitute(props: PostProps): Post {
        return new Post(
            props.id,
            props.authorId,
            props.title,
            Slug.create(props.slug),
            props.contentMarkdown,
            props.coverImageUrl,
            props.status,
            props.version,
            props.publishedAt,
            props.createdAt,
            props.updatedAt,
        );
    }

    public publish(now: Date = new Date()): void {
        this.assertPublishable();
        const nowIso = now?.toISOString();
        this.status = PostStatus.PUBLISHED;
        this.publishedAt = this.publishedAt ?? nowIso;
        this.updatedAt = nowIso;
        this.version += 1;
    }

    public archive(now: Date = new Date()): void {
        if (this.status === PostStatus.ARCHIVED) {
            return ;
        }

        this.status = PostStatus.ARCHIVED;
        this.updatedAt = now.toISOString();
        this.version += 1;
    }

    private assertPublishable(): void {
        if (this.status === PostStatus.ARCHIVED) {
            throw new Error('INVALID_STATUS_TRANSITION: Archived post cannot be published directly.');
        }

        if (this.contentMarkdown.trim().length < 20) {
            throw new Error('CONTENT_TOO_SHORT: Published post requires at least 20 characters.');
        }
    }

    public getId(): string {
        return this.id;
    }

    public getSlug(): string {
        return this.slug.getValue();
    }

    public getVersion(): number {
        return this.version;
    }

    public toPrimitives(): PostProps {
        return {
            id: this.id,
            authorId: this.authorId,
            title: this.title,
            slug: this.slug.getValue(),
            contentMarkdown: this.contentMarkdown,
            coverImageUrl: this.coverImageUrl,
            status: this.status,
            version: this.version,
            publishedAt: this.publishedAt,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
        }
    }

    public updateContent(
        title: string,
        contentMarkdown: string,
        coverImageUrl?: string | null,
        now: Date = new Date(),
    ): void {
        const cleanTitle = title.trim();
        if (cleanTitle.length < 5 || cleanTitle.length > 200) {
            throw new Error('INVALID_TITLE: Title must be between 5 and 200 characters.');
        }
        this.title = cleanTitle;
        this.contentMarkdown = contentMarkdown;
        if (coverImageUrl !== undefined) {
            this.coverImageUrl = coverImageUrl;
        }
        this.updatedAt = now.toISOString();
        this.version += 1;
    }
}