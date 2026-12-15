import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { VerificationCodeForm } from '@/components/auth/VerificationCodeForm';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';
import { toApiError } from '@/services/ApiError';

export default function LoginOtpPage() {
  const navigate = useNavigate();
  const { draft } = useOnboarding();
  const { setSession } = useAuth();
  const [error, setError] = useState<string | null>(null);

  if (!draft.generalEmail) return <Navigate to={paths.login} replace />;

  return (
    <VerificationCodeForm
      headerLabel="Login"
      eyebrow="Verify your email"
      title="Enter your verification code."
      description={`We sent a 6-digit code to ${draft.generalEmail}.`}
      changeLabel="Change email address"
      onChangeTarget={() => navigate(paths.login)}
      onBack={() => navigate(paths.login)}
      onResend={() => authService.requestEmailAuthOtp(draft.generalEmail, 'login')}
      onClearError={() => setError(null)}
      onVerify={async (code) => {
        try {
          const session = await authService.verifyEmailAuthOtp(draft.generalEmail, code);
          setSession(session);
          navigate(session.user.onboardingComplete ? paths.app : paths.signupName, { replace: true });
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
      hintTitle="If your code doesn't work"
      hintBody="Check your latest email (including spam). After six attempts, wait before requesting a new code."
    />
  );
}
