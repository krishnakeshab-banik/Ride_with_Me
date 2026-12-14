import { Router } from 'express';
import {
  completeOnboarding,
  deleteAccount,
  requestEmailOtp,
  requestPhoneOtp,
  updateProfile,
  updateUniversityVerification,
  verifyEmailOtp,
  verifyPhoneOtp,
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/requireAuth';
import { validate } from '../middleware/validate';
import {
  completeOnboardingSchema,
  requestEmailOtpSchema,
  requestPhoneOtpSchema,
  updateProfileSchema,
  updateUniversityVerificationSchema,
  verifyEmailOtpSchema,
  verifyPhoneOtpSchema,
} from '../validators/auth.validators';

export const authRouter = Router();

authRouter.post('/otp/request', validate(requestPhoneOtpSchema), requestPhoneOtp);
authRouter.post('/otp/verify', validate(verifyPhoneOtpSchema), verifyPhoneOtp);
authRouter.post('/email-otp/request', validate(requestEmailOtpSchema), requestEmailOtp);
authRouter.post('/email-otp/verify', validate(verifyEmailOtpSchema), verifyEmailOtp);

authRouter.post('/onboarding/complete', requireAuth, validate(completeOnboardingSchema), completeOnboarding);
authRouter.patch('/profile', requireAuth, validate(updateProfileSchema), updateProfile);
authRouter.patch(
  '/university-verification',
  requireAuth,
  validate(updateUniversityVerificationSchema),
  updateUniversityVerification,
);
authRouter.delete('/account', requireAuth, deleteAccount);
