import type { Request } from 'express';
import { z } from 'zod';

export const parseBody = <T extends z.ZodType>(
    schema: T,
    req: Request
): z.infer<T> => schema.parse(req.body ?? {});
