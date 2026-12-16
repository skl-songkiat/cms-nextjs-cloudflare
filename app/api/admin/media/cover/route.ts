import { createAppContainer } from '@/src/infrastructure/container';
import { mapErrorTONextResponse } from '@/src/presentation/http/api-response.helper';
import { NextResponse } from "vinext/shims/server";

export async function POST(request: Request): Promise<NextResponse> {
    try {
        const authorEmail = request.headers.get('cf-access-authenticated-user-email');
        if (!authorEmail && process.env.NODE_ENV === 'production') {
            return NextResponse.json({ error: 'Unauthorized'}, { status: 401 });
        }

        const formData = await request.formData();
        const file = formData.get('file');
        if (!(file instanceof File)) {
            return NextResponse.json(
                { error: 'INVALID_FILE: Image file is required under field name "file".'},
                { status : 400 },
            );
        }

        const { mediaStorage } = createAppContainer();
        const uploaded = await mediaStorage.uploadImage({
            bytes: await file.arrayBuffer(),
            mimeType: file.type,
            folder: 'posts/covers',
        });

        return NextResponse.json(uploaded, { status: 201 });
    } catch (error) {
        return mapErrorTONextResponse(error);
    }
}