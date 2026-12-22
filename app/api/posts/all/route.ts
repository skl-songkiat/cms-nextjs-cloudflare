import { createAppContainer } from "@/src/infrastructure/container";
import { mapErrorTONextResponse } from "@/src/presentation/http/api-response.helper";
import { NextResponse } from "vinext/shims/server";

export async function GET(): Promise<NextResponse> {
    try {
        const { getPostAllUseCase } = createAppContainer();
        const { user, posts, cacheStatus } = await getPostAllUseCase.execute();

        return NextResponse.json({user, posts}, {
            status: 200,
            headers: {
                'X-Edge-Cache': cacheStatus,
                'Cache-Control': 'private, no-store',
            }
        });
    } catch (error) {
        return mapErrorTONextResponse(error);
    }
}