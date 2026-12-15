import { Shield } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { InfoBox } from '@/components/ui/InfoBox';
import { TextField } from '@/components/ui/TextField';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { useOnboarding } from '@/context/OnboardingContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';
import { isValidEmail } from '@/utils/email';

export default function PhonePage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const [email, setEmail] = useState(draft.generalEmail);
  const [fieldError, setFieldError] = useState<string>();
  const { run, loading, error } = useAsyncAction(authService.requestEmailAuthOtp);
  const googleAction = useAsyncAction(authService.signInWithGoogle);

  const submit = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!isValidEmail(trimmed)) {
      setFieldError('Enter a valid email address.');
      return;
    }
    setFieldError(undefined);
    const result = await run(trimmed, 'signup');
    if (!result.ok) return;
    updateDraft({ generalEmail: trimmed });
    navigate(paths.signupOtp);
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.splash)}
      progress={{ current: 1, total: ONBOARDING_STEPS }}
      icon={Shield}
      eyebrow="Let’s get you in"
      title="Create your account"
      description="Continue with Google or verify your email address with a code."
      onSubmit={() => void submit()}
      footer={
        <>
          <Button type="submit" withArrow loading={loading}>
            Continue with Email
          </Button>
          <Button
            type="button"
            variant="secondary"
            loading={googleAction.loading}
            onClick={() => void googleAction.run()}
          >
            Continue with Google
          </Button>
          <p className="text-center text-sm text-ink-muted">
            Already using Ride With Me?{' '}
            <Link to={paths.login} className="font-semibold text-primary">
              Log in
            </Link>
          </p>
        </>
      }
    >
      <TextField
        label="Email address"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={fieldError ?? error?.message ?? googleAction.error?.message}
      />
      <InfoBox icon={Shield} title="Your email stays private">
        Other members only see your verified status, not your personal email.
      </InfoBox>
    </StepScreen>
  );
}
