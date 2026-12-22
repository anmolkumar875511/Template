import type { RequestHandler, Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../lib/crypto.js';
import { AppError } from '../lib/error.js';

export const requireAuth: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
    const unAuthorized = new AppError(
        401,
        'Authentication required',
        'UNAUTHORIZED'
    );
    if (scheme !== 'Bearer' || !token) {
        throw unAuthorized;
    }
    try {
        res.locals.id = await verifyAccessToken(token);
    } catch (error) {
        throw unAuthorized;
    }
    next();
};
