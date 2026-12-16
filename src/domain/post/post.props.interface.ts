import { PostStatus } from "./post.status.enum";

export interface PostProps {
    id: string;
    authorId: string;
    title: string;
    slug: string;
    contentMarkdown: string;
    coverImageUrl: string | null;
    status: PostStatus;
    version: number;
    publishedAt: string | null;
    createdAt: string;
    updatedAt: string;
}