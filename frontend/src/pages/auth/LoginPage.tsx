import { Shield } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { InfoBox } from '@/components/ui/InfoBox';
import { TextField } from '@/components/ui/TextField';
import { useOnboarding } from '@/context/OnboardingContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';
import { isValidEmail } from '@/utils/email';

export default function LoginPage() {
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
    const result = await run(trimmed, 'login');
    if (!result.ok) return;
    updateDraft({ generalEmail: trimmed });
    navigate(paths.loginOtp);
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.splash)}
      headerLabel="Welcome back"
      icon={Shield}
      eyebrow="The welcome back"
      title="Log in to Ride With Me"
      description="Continue with Google or use the email address associated with your account."
      onSubmit={() => void submit()}
      footer={
        <>
          <Button type="submit" withArrow loading={loading}>
            Send login code
          </Button>
          <Button
            type="button"
            variant="secondary"
            loading={googleAction.loading}
            onClick={() => void googleAction.run()}
          >
            Continue with Google
          </Button>
          <p className="text-center text-xs leading-relaxed text-ink-muted">
            By continuing you agree to the Terms and Privacy Policy.{' '}
            <Link to={paths.signupPhone} className="font-semibold text-primary">
              Create an account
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
      <InfoBox icon={Shield} title="Same account, same profile">
        Sign in with Google in one tap, or receive a verification code in your inbox.
      </InfoBox>
    </StepScreen>
  );
}
