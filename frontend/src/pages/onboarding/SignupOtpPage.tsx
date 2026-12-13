import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { VerificationCodeForm } from '@/components/auth/VerificationCodeForm';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';
import { toApiError } from '@/services/ApiError';
import { formatPhoneWithCode } from '@/utils/phone';

export default function SignupOtpPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const { setSession } = useAuth();
  const [error, setError] = useState<string | null>(null);

  if (!draft.phone) return <Navigate to={paths.signupPhone} replace />;

  return (
    <VerificationCodeForm
      progress={{ current: 2, total: ONBOARDING_STEPS }}
      eyebrow="Check your messages"
      title="Enter your verification code."
      description={`We sent a six-digit SMS code to ${formatPhoneWithCode(draft.phone)}.`}
      changeLabel="Change phone number"
      onChangeTarget={() => navigate(paths.signupPhone)}
      onBack={() => navigate(paths.signupPhone)}
      onResend={() => authService.requestPhoneOtp(draft.phone, 'signup')}
      onClearError={() => setError(null)}
      onVerify={async (code) => {
        try {
          const session = await authService.verifyPhoneOtp(draft.phone, code);
          setSession(session);
          updateDraft({ phoneVerified: true });
          navigate(paths.signupName);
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
      hintTitle="If your code doesn’t work"
      hintBody="Check the latest SMS. After six attempts, wait before you request a new code."
    />
  );
}
