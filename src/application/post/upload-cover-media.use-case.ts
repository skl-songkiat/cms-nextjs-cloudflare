import { MediaStoragePort, UploadedMedia } from "@/src/domain/post/post.ports";

export interface UploadCoverMediaInput {
    bytes: ArrayBuffer;
    mimeType: string;
}

export class UploadCoverMediaUseCase {
    constructor(private readonly mediaStorage: MediaStoragePort) {}

    public async execute(input: UploadCoverMediaInput): Promise<UploadedMedia> {
        return this.mediaStorage.uploadImage({
            bytes: input.bytes,
            mimeType: input.mimeType,
            folder: 'posts/covers',
        })
    }
}