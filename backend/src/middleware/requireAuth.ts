import type { RequestHandler } from 'express';
import { AppError } from '../utils/AppError';

export interface AuthedRequest {
  userId: string;
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.header('authorization');
  if (!header?.startsWith('Bearer ') || header.length < 12) {
    next(AppError.unauthorized());
    return;
  }
  (req as typeof req & AuthedRequest).userId = header.slice('Bearer '.length).trim();
  next();
};
