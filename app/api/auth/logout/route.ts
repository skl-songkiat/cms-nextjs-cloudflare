import { NextResponse } from "vinext/shims/server";

export async function POST(): Promise<NextResponse> {
    const res = NextResponse.json({ ok: true }, { status: 200 });
    res.cookies.set('cms_session', '', { httpOnly: true, path: '/', maxAge: 0});
    return res;
}