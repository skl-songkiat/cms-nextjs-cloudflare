import { NextRequest, NextResponse } from "vinext/shims/server";

export function mapErrorTONextResponse(error: unknown): NextResponse {
    const message = error instanceof Error ? error.message : 'Unexpected internal error';

    if (message.startsWith("POST_NOT_FOUND")) {
        return NextResponse.json({error: message }, {status: 404});
    }

    if (message.startsWith("CONCURRENCY_CONFLICT")) {
        return NextResponse.json({error: message }, {status: 409});
    }

    if (
        message.startsWith("INVALID_") ||
        message.startsWith("CONTENT_TOO_SHORT") ||
        message.startsWith("UNSUPPORTED_MEDIA_TYPE") ||
        message.startsWith("FILE_TOO_LARGE")
    ) {
        return NextResponse.json({ error: message }, { status: 400 });
    }

    console.error("[API Unhandled Error]", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
}