import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { VerificationCodeForm } from '@/components/auth/VerificationCodeForm';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';
import { toApiError } from '@/services/ApiError';

export default function EmailOtpPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const [error, setError] = useState<string | null>(null);
  const email = draft.community === 'university' ? draft.universityEmail : draft.generalEmail;
  const backPath = draft.community === 'university' ? paths.signupCampusEmail : paths.signupCommunity;
  const campus = draft.community === 'university';

  if (!email) return <Navigate to={backPath} replace />;

  return (
    <VerificationCodeForm
      progress={{ current: 10, total: ONBOARDING_STEPS }}
      eyebrow={campus ? 'Campus verification' : 'Email verification'}
      title="Check your email."
      description={`We sent a six-digit code to ${email}.`}
      changeLabel="Change email"
      onChangeTarget={() => navigate(backPath)}
      onBack={() => navigate(backPath)}
      onClearError={() => setError(null)}
      onResend={() =>
        authService.requestEmailOtp(email, campus ? 'university' : 'general', draft.study.universityId)
      }
      onVerify={async (code) => {
        try {
          await authService.verifyEmailOtp(email, code);
          updateDraft({ emailVerified: true });
          navigate(paths.signupPreferences);
        } catch (caught) {
          const apiError = toApiError(caught);
          setError(
            apiError.code === 'OTP_LOCKED'
              ? apiError.message
              : 'Check the latest email, or resend a code when the timer ends.',
          );
        }
      }}
      submitLabel="Verify email"
      errorTitle="That code didn’t match."
      errorMessage={error}
      hintTitle={campus ? 'Campus verification pending' : 'Protecting members'}
      hintBody={
        campus
          ? 'After you verify, you’ll unlock the verified campus badge.'
          : 'This email confirms your identity but does not unlock campus-only matching.'
      }
    />
  );
}
