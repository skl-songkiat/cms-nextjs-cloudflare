export interface CreateDraftParams {
    id: string;
    authorId: string;
    title: string;
    rawSlug: string;
    contentMarkdown: string;
    coverImageUrl?: string | null;
    now?: Date;
}