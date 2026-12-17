import { Router } from 'express';
import {
  completeOnboarding,
  deleteAccount,
  getSession,
  requestEmailAuthOtp,
  requestEmailOtp,
  requestPhoneOtp,
  updateCommunity,
  updateProfile,
  updateUniversityVerification,
  verifyEmailAuthOtp,
  verifyEmailOtp,
  verifyPhoneOtp,
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/requireAuth';
import { validate } from '../middleware/validate';
import {
  completeOnboardingSchema,
  requestEmailAuthOtpSchema,
  requestEmailOtpSchema,
  requestPhoneOtpSchema,
  updateCommunitySchema,
  updateProfileSchema,
  updateUniversityVerificationSchema,
  verifyEmailAuthOtpSchema,
  verifyEmailOtpSchema,
  verifyPhoneOtpSchema,
} from '../validators/auth.validators';

export const authRouter = Router();

authRouter.post('/otp/request', validate(requestPhoneOtpSchema), requestPhoneOtp);
authRouter.post('/otp/verify', validate(verifyPhoneOtpSchema), verifyPhoneOtp);
authRouter.post('/email-login/request', validate(requestEmailAuthOtpSchema), requestEmailAuthOtp);
authRouter.post('/email-login/verify', validate(verifyEmailAuthOtpSchema), verifyEmailAuthOtp);
authRouter.post('/email-otp/request', requireAuth, validate(requestEmailOtpSchema), requestEmailOtp);
authRouter.post('/email-otp/verify', validate(verifyEmailOtpSchema), verifyEmailOtp);

authRouter.get('/session', requireAuth, getSession);
authRouter.post('/onboarding/complete', requireAuth, validate(completeOnboardingSchema), completeOnboarding);
authRouter.patch('/profile', requireAuth, validate(updateProfileSchema), updateProfile);
authRouter.patch(
  '/university-verification',
  requireAuth,
  validate(updateUniversityVerificationSchema),
  updateUniversityVerification,
);
authRouter.patch('/community', requireAuth, validate(updateCommunitySchema), updateCommunity);
authRouter.delete('/account', requireAuth, deleteAccount);
