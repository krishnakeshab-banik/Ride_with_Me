import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { VerificationCodeForm } from '@/components/auth/VerificationCodeForm';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';
import { toApiError } from '@/services/ApiError';
import { formatPhoneWithCode } from '@/utils/phone';

export default function LoginOtpPage() {
  const navigate = useNavigate();
  const { draft } = useOnboarding();
  const { setSession } = useAuth();
  const [error, setError] = useState<string | null>(null);

  if (!draft.phone) return <Navigate to={paths.login} replace />;

  return (
    <VerificationCodeForm
      headerLabel="Login"
      eyebrow="Verify your number"
      title="Enter your verification code."
      description={`We sent a 6-digit SMS code to ${formatPhoneWithCode(draft.phone)}.`}
      changeLabel="Change phone number"
      onChangeTarget={() => navigate(paths.login)}
      onBack={() => navigate(paths.login)}
      onResend={() => authService.requestPhoneOtp(draft.phone, 'login')}
      onClearError={() => setError(null)}
      onVerify={async (code) => {
        try {
          const session = await authService.verifyPhoneOtp(draft.phone, code);
          setSession(session);
          navigate(session.user.onboardingComplete ? paths.app : paths.signupName, { replace: true });
        } catch (caught) {
          const apiError = toApiError(caught);
          setError(
            apiError.code === 'OTP_LOCKED'
              ? apiError.message
              : 'Check the latest SMS, or resend a code when the timer ends.',
          );
        }
      }}
      submitLabel="Verify and Continue"
      errorTitle="That code didn’t match."
      errorMessage={error}
      hintTitle="If your code doesn't work"
      hintBody="Check the latest SMS. After six attempts, wait before you request a new code."
    />
  );
}
