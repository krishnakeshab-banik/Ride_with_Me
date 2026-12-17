import type { RequestHandler } from 'express';
import type { AuthedRequest } from '../middleware/requireAuth';
import { authService } from '../services/auth.service';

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
    const { email, community, universityId } = req.body as {
      email: string;
      community?: 'university' | 'general';
      universityId?: string;
    };
    const userId = (req as typeof req & AuthedRequest).userId;
    await authService.requestEmailOtp(email, community ?? 'general', universityId, userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const verifyEmailOtp: RequestHandler = async (req, res, next) => {
  try {
    const { email, code } = req.body as { email: string; code: string };
    await authService.verifyEmailOtp(email, code);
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

export const updateCommunity: RequestHandler = async (req, res, next) => {
  try {
    const { userId, accessToken } = req as typeof req & AuthedRequest;
    const { community } = req.body as { community: 'university' | 'general' };
    const session = await authService.setCommunity(userId, accessToken, community);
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
