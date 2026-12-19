import { AuthTokenPayload } from "@/src/domain/user/user.ports";
import { verifyJwt } from "@/src/infrastructure/auth/crypto-auth.service";
import { env } from "cloudflare:workers";

export async function verifySessionToken(token: string | undefined | null): Promise<AuthTokenPayload | null> {
    if (!token) {
        return null;
    }

    const jwtSecret = (env as unknown as { JWT_SECRET: string }).JWT_SECRET;
    if (!jwtSecret) {
        return null;
    }

    return verifyJwt(token, jwtSecret);
}

export async function requireSessionUser(request: Request): Promise<AuthTokenPayload> {
    const cookieHeader = request.headers.get('cookie') ?? '';
    const match = cookieHeader.match(/(?:^|;\s*)cms_session=([^;]+)/);
    const token = match ? decodeURIComponent(match[1]) : null;

    if (!token) {
        throw new Error('UNAUTHORIZED: Missing cms_session cookie.');
    }

    const payload = await verifySessionToken(token);
    if (!payload) {
        throw new Error('UNAUTHORIZED: Invalid or expired session token.');
    }

    return payload;
}