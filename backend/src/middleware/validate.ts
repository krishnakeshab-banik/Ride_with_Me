import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

type RequestPart = 'body' | 'query' | 'params';

/**
 * Validates a part of the request against a Zod schema.
 * Parsed (and coerced) data replaces the original; failures flow to the error handler.
 */
export const validate =
  (schema: ZodType, part: RequestPart = 'body'): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      next(result.error);
      return;
    }
    Object.defineProperty(req, part, { value: result.data, writable: true, configurable: true });
    next();
  };
