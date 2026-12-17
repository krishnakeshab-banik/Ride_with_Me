import { Mail, Shield } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { InfoBox } from '@/components/ui/InfoBox';
import { TextField } from '@/components/ui/TextField';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { findUniversity } from '@/constants/universities';
import { useOnboarding } from '@/context/OnboardingContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';
import { isValidEmail } from '@/utils/email';

export default function CampusEmailPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const [email, setEmail] = useState(draft.universityEmail);
  const [fieldError, setFieldError] = useState<string>();
  const { run, loading, error, clearError } = useAsyncAction(authService.requestEmailOtp);
  const university = findUniversity(draft.study.universityId);
  const domainError = error?.code === 'UNIVERSITY_DOMAIN_MISMATCH';

  if (!university) return <Navigate to={paths.signupUniversity} replace />;

  const submit = async () => {
    if (!isValidEmail(email)) {
      setFieldError('Enter a valid university email address.');
      return;
    }
    setFieldError(undefined);
    const result = await run(email, 'university', draft.study.universityId);
    if (!result.ok) return;
    updateDraft({ universityEmail: email.trim(), community: 'university' });
    navigate(paths.signupEmailOtp);
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.signupUniversity)}
      progress={{ current: 8, total: ONBOARDING_STEPS }}
      icon={Shield}
      eyebrow={`${university.shortName} campus`}
      title="Verify your campus identity."
      description="College verification is optional. Each campus email can be used by only one account."
      onSubmit={() => void submit()}
      footer={
        <>
          <Button type="submit" withArrow loading={loading}>
            Send verification code
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              updateDraft({ community: 'general' });
              navigate(paths.signupPreferences);
            }}
          >
            Skip for now
          </Button>
        </>
      }
    >
      <TextField
        label="University email"
        type="email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setFieldError(undefined);
          clearError();
        }}
        leadingIcon={Mail}
        placeholder={`aarav@${university.emailDomains[0]}`}
        error={fieldError ?? (domainError ? undefined : error?.message)}
        autoComplete="email"
      />
      {domainError && (
        <InfoBox variant="error" title={`This email doesn’t match ${university.shortName}`}>
          {error?.message}
        </InfoBox>
      )}
      <InfoBox icon={Shield} title="Why verify your email?">
        Your university email confirms you’re part of this campus community. It is never shown on your profile.
      </InfoBox>
      <button
        type="button"
        className="w-fit text-sm font-semibold text-primary"
        onClick={() => {
          updateDraft({ community: 'general' });
          navigate(paths.signupPreferences);
        }}
      >
        Need help with a different campus domain?
      </button>
    </StepScreen>
  );
}
