import { MediaStoragePort, UploadedMedia, UploadFileInput } from "@/src/domain/post/post.ports";

const ALLOWED_MIME_TYPE = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export class R2MediaAdapter implements MediaStoragePort {

    private readonly publicBaseUrl: string;

    constructor(
        private readonly bucket: R2Bucket,
        publicBaseUrl: string,
    ){
        this.publicBaseUrl = publicBaseUrl.replace(/\/$/, '');
    }

    public async uploadImage(file: UploadFileInput): Promise<UploadedMedia> {
        const objectKey = this.validateAndBuildKey(file);

        await this.bucket.put(objectKey, file.bytes, {
            httpMetadata: {
                contentType: file.mimeType,
                cacheControl: 'public, max-age=31536000, immuable',
            }
        });

        return {
            objectKey,
            publicUrl: `${this.publicBaseUrl}/${objectKey}`,
        };
    }

    public async deleteObject(key: string): Promise<void> {
        await this.bucket.delete(key);
    }

    private validateAndBuildKey(file: UploadFileInput): string {
        if (!ALLOWED_MIME_TYPE.has(file.mimeType)) {
            throw new Error(`UNSUPPORTED_MEDIA_TYPE: ${file.mimeType} is not allowed.`);
        }

        if (file.bytes.byteLength > MAX_FILE_SIZE_BYTES) {
            throw new Error(`FILE_TOO_LARGE: Image exceeds maximum size of 5MB.`);
        }

        const ext = file.mimeType.split('/')[1] === 'jpeg' ? 'jpg' : file.mimeType.split('/')[1];
        const safeFolder = file.folder.replace(/[^a-zA-Z0-9/_-]/g, '').replace(/^\/|\$/g, '');
        return `${safeFolder}/${crypto.randomUUID()}.${ext}`;
    }

}