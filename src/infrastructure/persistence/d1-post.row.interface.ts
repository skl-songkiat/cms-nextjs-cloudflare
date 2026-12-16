interface D1PostRow {
    id: string;
    author_id: string;
    title: string;
    slug: string;
    content_markdown: string;
    cover_image_url: string | null;
    status: string;
    version: number;
    published_at: string |null;
    created_at: string;
    updated_at: string;
}