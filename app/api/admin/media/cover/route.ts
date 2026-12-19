import { createAppContainer } from '@/src/infrastructure/container';
import { mapErrorTONextResponse } from '@/src/presentation/http/api-response.helper';
import { requireSessionUser } from '@/src/presentation/http/session.helper';
import { NextResponse } from "vinext/shims/server";

export async function POST(request: Request): Promise<NextResponse> {
    try {
        const cfAccessEmail = request.headers.get('cf-access-authenticated-user-email');
        if (!cfAccessEmail) {
            await requireSessionUser(request);
        }

        const formData = await request.formData();
        const file = formData.get('file');
        if (!(file instanceof File)) {
            return NextResponse.json(
                { error: 'INVALID_FILE: Image file is required under field name "file".'},
                { status : 400 },
            );
        }

        const { uploadCoverMediaUseCase } = createAppContainer();
        const uploaded = await uploadCoverMediaUseCase.execute({
            bytes: await file.arrayBuffer(),
            mimeType: file.type,
        });

        return NextResponse.json(uploaded, { status: 201 });
    } catch (error) {
        return mapErrorTONextResponse(error);
    }
}