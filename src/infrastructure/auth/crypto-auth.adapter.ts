import { AuthTokenPayload, PasswordHasherPort, TokenServicePort } from "@/src/domain/user/user.ports";
import { hashPassword, signJwt, verifyJwt, verifyPassword } from "./crypto-auth.service";

export class CryptoAuthAdapter implements PasswordHasherPort, TokenServicePort {

    constructor(private readonly jwtSecret: string) {}

    sign(payload: Omit<AuthTokenPayload, "exp">): Promise<string> {
       return signJwt(payload, this.jwtSecret);
    }
    verifyToken(token: string): Promise<AuthTokenPayload | null> {
        return verifyJwt(token, this.jwtSecret);
    }
    hash(plainPassword: string): Promise<string> {
        return hashPassword(plainPassword);
    }
    verify(plainPassword: string, storedHash: string): Promise<boolean> {
        return verifyPassword(plainPassword, storedHash);
    }

}