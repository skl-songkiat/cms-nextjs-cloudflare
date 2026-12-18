import { PostRepositoryPort } from "@/src/domain/post/post.ports";
import { PostProps } from "@/src/domain/post/post.props.interface";

export interface GetPostForEditInput {
    postId: string;
    actorId: string;
    actorRole: 'AUTHOR' | 'ADMIN';
}

export class GetPostForEditUseCase {
    constructor(private readonly postRepo: PostRepositoryPort) {}

    public async execute(input: GetPostForEditInput): Promise<PostProps> {
        const post = await this.postRepo.findById(input.postId);
        if (!post) {
            throw new Error(`POST_NOT_FOUND: Post "${input.postId}" was not found.`);
        }

        const snapshot = post.toPrimitives();
        if (snapshot.authorId !== input.actorId && input.actorRole !== 'ADMIN') {
            throw new Error(`FORBIDDEN: You can only edit your own posts.`);
        }

        return snapshot;
    }
}