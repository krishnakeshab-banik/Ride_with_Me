import type { RequestHandler } from 'express';
import { env } from '../config/env';
import { supabaseAdmin } from '../config/supabase';
import { AppError } from '../utils/AppError';

export interface AuthedRequest {
  userId: string;
  accessToken: string;
}

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const header = req.header('authorization');
  if (!header?.startsWith('Bearer ') || header.length < 12) {
    next(AppError.unauthorized());
    return;
  }

  const token = header.slice('Bearer '.length).trim();

  if (supabaseAdmin && env.NODE_ENV !== 'test') {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data.user) {
      next(AppError.unauthorized('Your session has expired. Please sign in again.'));
      return;
    }
    (req as typeof req & AuthedRequest).userId = data.user.id;
    (req as typeof req & AuthedRequest).accessToken = token;
    next();
    return;
  }

  (req as typeof req & AuthedRequest).userId = token;
  (req as typeof req & AuthedRequest).accessToken = token;
  next();
};
