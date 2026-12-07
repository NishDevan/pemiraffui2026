import { SignJWT, jwtVerify } from 'jose';

export function getSecretKey() {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error('JWT_SECRET must be configured with at least 32 characters.');
    }

    return new TextEncoder().encode(secret);
}

export function isAdminNpm(npm) {
    if (typeof npm !== 'string' || npm.length === 0) {
        return false;
    }

    const adminNpms = (process.env.ADMIN_NPM || '')
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean);

    return adminNpms.includes(npm);
}

export function hasAdminSecret(request, headerName) {
    const secret = process.env.ADMIN_SECRET;
    return Boolean(
        secret &&
        secret.length >= 32 &&
        request.headers.get(headerName) === secret
    );
}

// Creating JWT Token
export async function createSessionToken(payload) {
    return await new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('2h') // The token will be valid for 2 hours
        .sign(getSecretKey());
}

// Verifying JWT Token
export async function verifySessionToken(token) {
    const secretKey = getSecretKey();

    try {
        const { payload } = await jwtVerify(token, secretKey);
        return payload;
    } catch (error) {
        return null; // If the token is invalid or expired
    }
}