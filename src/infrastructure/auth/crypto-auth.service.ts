import { AuthTokenPayload } from "@/src/domain/user/user.ports";

const PBKDF2_ITERATIONS = 100_000;
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; 


export async function hashPassword(plainPassword: string): Promise<string> {
    if (plainPassword.length < 8) {
        throw new Error('INVALID_PASSWORD: Password must be at least 8 characters.');
    }

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const keyMaterial = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(plainPassword),
        'PBKDF2',
        false,
        ['deriveBits']
    );
    const derived = await crypto.subtle.deriveBits(
        {
            name: 'PBKDF2',
            salt,
            iterations: PBKDF2_ITERATIONS,
            hash: 'SHA-256',
        },
        keyMaterial,
        256
    );
    return `${bytesToHex(salt)}:${bytesToHex(new Uint8Array(derived))}`;
}

export async function verifyPassword(plainPassword: string, storedHash: string): Promise<boolean> {
    const [saltHex, expectedHashHex] = storedHash.split(':');
    if (!saltHex || !expectedHashHex) return false;
    const salt = hexToBytes(saltHex);
    const keyMaterial = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(plainPassword),
        'PBKDF2',
        false,
        ['deriveBits']
    );
    const derived = await crypto.subtle.deriveBits({
        name: 'PBKDF2',
        salt,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256',  
    }, keyMaterial, 256);
    return timingSafeEqual(bytesToHex(new Uint8Array(derived)), expectedHashHex);
}

export async function signJwt(payload: Omit<AuthTokenPayload, 'exp'>, secret: string): Promise<string> {
    const header = base64UrlEncode(JSON.stringify({
        alg: 'HS256',
        typ: 'JWT',
    }));
    const fullPayload: AuthTokenPayload = { ...payload, exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS };
    const body = base64UrlEncode(JSON.stringify(fullPayload));
    const data = `${header}.${body}`;
    const key = await importHmacKey(secret);
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
    return `${data}.${base64UrlEncodeBytes(new Uint8Array(sig))}`;
}

export async function verifyJwt(token: string, secret: string): Promise<AuthTokenPayload | null> {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, body, sig] = parts;
    const key = await importHmacKey(secret);
    const valid = await crypto.subtle.verify(
        'HMAC',
        key,
        base64UrlDecodeBytes(sig),
        new TextEncoder().encode(`${header}.${body}`),
    );

    if (!valid) return null;

    const payload = JSON.parse(base64UrlDecode(body)) as AuthTokenPayload;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
    return crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign', 'verify'],
    );
}

function bytesToHex(bytes: Uint8Array): string {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
    return new Uint8Array(hex.match(/.{1,2}/g)!.map((b) => parseInt(b, 16)));
}

function timingSafeEqual(a: string, b: string): boolean {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
        diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
}

function base64UrlEncode(str: string): string {
    return base64UrlEncodeBytes(new TextEncoder().encode(str));
}

function base64UrlEncodeBytes(bytes: Uint8Array): string {
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): string {
    return new TextDecoder().decode(base64UrlDecodeBytes(str));
}

function base64UrlDecodeBytes(str: string): Uint8Array<ArrayBuffer>  {
    const pad = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
    return Uint8Array.from(atob(pad), (c) => c.charCodeAt(0));
}