import { AuthTokenPayload, CurrenUserProviderPort, TokenServicePort } from "@/src/domain/user/user.ports";
import { cookies } from "vinext/shims/headers";

export class CookieSessionUserProvider implements CurrenUserProviderPort {

    constructor(private readonly tokenService: TokenServicePort){}

    public async getCurrentUser(): Promise<AuthTokenPayload> {
        const cookieStore = await cookies();
        const token = cookieStore.get('cms_session')?.value;

        if (!token) {
            throw new Error('UNAUTHORIZED: Missing cms_session cookie.');
        }

        const payload = await this.tokenService.verifyToken(token);
        if (!payload) {
            throw new Error('UNAUTHORIZED: Invalid or expired session token.');
        }

        return payload;
    }

}