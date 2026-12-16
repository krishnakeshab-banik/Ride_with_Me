import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { VerificationCodeForm } from '@/components/auth/VerificationCodeForm';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';
import { toApiError } from '@/services/ApiError';

export default function SignupOtpPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const { setSession } = useAuth();
  const [error, setError] = useState<string | null>(null);

  if (!draft.generalEmail) return <Navigate to={paths.signupPhone} replace />;

  return (
    <VerificationCodeForm
      progress={{ current: 2, total: ONBOARDING_STEPS }}
      eyebrow="Check your inbox"
      title="Enter your verification code."
      description={`We sent a six-digit code to ${draft.generalEmail}.`}
      changeLabel="Change email address"
      onChangeTarget={() => navigate(paths.signupPhone)}
      onBack={() => navigate(paths.signupPhone)}
      onResend={() => authService.requestEmailAuthOtp(draft.generalEmail, 'signup')}
      onClearError={() => setError(null)}
      onVerify={async (code) => {
        try {
          const session = await authService.verifyEmailAuthOtp(draft.generalEmail, code);
          setSession(session);
          updateDraft({ emailVerified: true });
          navigate(paths.signupName);
        } catch (caught) {
          const apiError = toApiError(caught);
          setError(
            apiError.code === 'OTP_LOCKED'
              ? apiError.message
              : 'Check your inbox or spam folder, or resend a code when the timer ends.',
          );
        }
      }}
      submitLabel="Verify and Continue"
      errorTitle="That code didn’t match."
      errorMessage={error}
      hintTitle="If your code doesn’t work"
      hintBody="Check your latest email (including spam). After six attempts, wait before you request a new code."
    />
  );
}
