import type { Request, RequestHandler } from 'express';
import type { AuthedRequest } from '../middleware/requireAuth';
import { authService } from '../services/auth.service';

const extractBearerToken = (req: Request): string | undefined => {
  const header = req.header('authorization');
  if (!header?.startsWith('Bearer ') || header.length < 12) return undefined;
  return header.slice('Bearer '.length).trim();
};

export const requestPhoneOtp: RequestHandler = async (req, res, next) => {
  try {
    const { phone, purpose } = req.body as { phone: string; purpose: 'signup' | 'login' };
    await authService.requestPhoneOtp(phone, purpose);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const verifyPhoneOtp: RequestHandler = async (req, res, next) => {
  try {
    const { phone, code } = req.body as { phone: string; code: string };
    const session = await authService.verifyPhoneOtp(phone, code);
    res.json(session);
  } catch (err) {
    next(err);
  }
};

export const requestEmailAuthOtp: RequestHandler = async (req, res, next) => {
  try {
    const { email, purpose } = req.body as { email: string; purpose: 'signup' | 'login' };
    await authService.requestEmailAuthOtp(email, purpose);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const verifyEmailAuthOtp: RequestHandler = async (req, res, next) => {
  try {
    const { email, code } = req.body as { email: string; code: string };
    const session = await authService.verifyEmailAuthOtp(email, code);
    res.json(session);
  } catch (err) {
    next(err);
  }
};

export const requestEmailOtp: RequestHandler = async (req, res, next) => {
  try {
    const { email } = req.body as { email: string };
    await authService.requestEmailOtp(email, extractBearerToken(req));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const verifyEmailOtp: RequestHandler = async (req, res, next) => {
  try {
    const { email, code } = req.body as { email: string; code: string };
    await authService.verifyEmailOtp(email, code, extractBearerToken(req));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const completeOnboarding: RequestHandler = async (req, res, next) => {
  try {
    const { userId, accessToken } = req as typeof req & AuthedRequest;
    const session = await authService.completeOnboarding(userId, accessToken, req.body);
    res.json(session);
  } catch (err) {
    next(err);
  }
};

export const updateProfile: RequestHandler = async (req, res, next) => {
  try {
    const { userId, accessToken } = req as typeof req & AuthedRequest;
    const session = await authService.updateProfile(userId, accessToken, req.body);
    res.json(session);
  } catch (err) {
    next(err);
  }
};

export const updateUniversityVerification: RequestHandler = async (req, res, next) => {
  try {
    const { userId, accessToken } = req as typeof req & AuthedRequest;
    const { universityId, email } = req.body as { universityId: string; email: string };
    const session = await authService.updateUniversityVerification(userId, accessToken, universityId, email);
    res.json(session);
  } catch (err) {
    next(err);
  }
};

export const deleteAccount: RequestHandler = async (req, res, next) => {
  try {
    const { userId } = req as typeof req & AuthedRequest;
    await authService.deleteAccount(userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const getSession: RequestHandler = async (req, res, next) => {
  try {
    const { userId, accessToken } = req as typeof req & AuthedRequest;
    const session = await authService.getSession(userId, accessToken);
    res.json(session);
  } catch (err) {
    next(err);
  }
};
