import { createHash, randomBytes } from 'node:crypto';
import argon2 from 'argon2';
import { jwtVerify, SignJWT } from 'jose';
import { env } from '../config/env.js';

function hashPassword(password: string) {
    return argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 19_456,
        timeCost: 2,
        parallelism: 1,
    });
}

function verifyPassword(hash: string, password: string) {
    return argon2.verify(hash, password);
}

function randomToken() {
    return randomBytes(32).toString('base64url');
}

function sha256(value: string) {
    return createHash('sha256').update(value).digest('hex');
}

const secret = new TextEncoder().encode(env.JWT_ACCESS_TOKEN);

function signAccessToken(userID: string) {
    return new SignJWT()
        .setProtectedHeader({ alg: 'HS256' })
        .setSubject(userID)
        .setIssuedAt()
        .setExpirationTime(`${env.ACCESS_TOKEN_TTL_MINUTES}m`)
        .sign(secret);
}

async function verifyAccessToken(token: string) {
    const { payload } = await jwtVerify(token, secret, {
        algorithms: ['HS256'],
        requiredClaims: ['sub', 'exp'],
    });
    return payload.sub!;
}

export {
    hashPassword,
    verifyPassword,
    randomToken,
    sha256,
    signAccessToken,
    verifyAccessToken,
};
