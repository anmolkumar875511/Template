import type { ErrorRequestHandler, RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../lib/error.js';
import { logger } from '../lib/logger.js';

const notFound: RequestHandler = () => {
    throw new AppError(404, 'Route not found', 'NOT_FOUND');
};

const errorHandler: ErrorRequestHandler = (err, req_, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof z.ZodError) {
        res.status(400).json({
            error: {
                code: 'VALIDATION_ERROR',
                message: 'Invalid Input',
                fields: z.flattenError(err).fieldErrors,
            },
        });
        return;
    }

    if (err instanceof AppError) {
        res.status(err.status).json({
            error: {
                code: err.code,
                message: err.message,
            },
        });
        return;
    }

    if (typeof err?.status === 'number' && err.status < 500) {
        res.status(err.status).json({
            error: {
                code: 'BAD_REQUEST',
                message: 'Bad request',
            },
        });
        return;
    }

    logger.error(
        {
            name: err?.name,
            stack: err?.stack?.split('\n').slice(-8),
        },
        'Unhandled error'
    );

    res.status(500).json({
        error: {
            code: 'INTERNAL',
            message: 'Something went wrong',
        },
    });
};

export { notFound, errorHandler };
