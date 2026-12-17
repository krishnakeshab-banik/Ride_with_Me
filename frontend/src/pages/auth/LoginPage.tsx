import { Fingerprint, Shield } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { InfoBox } from '@/components/ui/InfoBox';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { authService } from '@/services/authService';
import { isValidEmail } from '@/utils/email';
import { postLoginPath, rememberReturnPath } from '@/utils/returnPath';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setSession } = useAuth();
  const { draft, updateDraft } = useOnboarding();
  const [email, setEmail] = useState(draft.generalEmail);
  const [fieldError, setFieldError] = useState<string>();
  const [passkeyError, setPasskeyError] = useState<string>();
  const [passkeyLoading, setPasskeyLoading] = useState(false);
  const { run, loading, error } = useAsyncAction(authService.requestEmailAuthOtp);
  const googleAction = useAsyncAction(authService.signInWithGoogle);
  const passkeysSupported = authService.passkeysSupported();
  const conditionalAbortRef = useRef<AbortController | null>(null);
  const conditionalTaskRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    rememberReturnPath(searchParams.get('next'));
  }, [searchParams]);

  const finishPasskeyLogin = async (options?: { mediation?: CredentialMediationRequirement; signal?: AbortSignal }) => {
    const session = await authService.signInWithPasskey(options);
    setSession(session);
    navigate(postLoginPath(session.user.onboardingComplete, session.user.onboardingComplete ? paths.app : paths.signupName), {
      replace: true,
    });
  };

  useEffect(() => {
    const controller = new AbortController();
    conditionalAbortRef.current = controller;
    conditionalTaskRef.current = (async () => {
      if (!(await authService.passkeyAutofillSupported())) return;
      if (controller.signal.aborted) return;
      try {
        await finishPasskeyLogin({ mediation: 'conditional', signal: controller.signal });
      } catch {
        /* Conditional UI stays silent until the user picks a passkey or cancels. */
      }
    })();
    return () => {
      controller.abort();
      if (conditionalAbortRef.current === controller) conditionalAbortRef.current = null;
    };
    // finishPasskeyLogin closes over navigate/setSession from the first render, which is enough for login.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!isValidEmail(trimmed)) {
      setFieldError('Enter a valid email address.');
      return;
    }
    setFieldError(undefined);
    setPasskeyError(undefined);
    const result = await run(trimmed, 'login');
    if (!result.ok) return;
    updateDraft({ generalEmail: trimmed });
    navigate(paths.loginOtp);
  };

  const continueWithPasskey = async () => {
    setPasskeyLoading(true);
    setPasskeyError(undefined);
    setFieldError(undefined);
    try {
      conditionalAbortRef.current?.abort();
      await conditionalTaskRef.current;
      try {
        await finishPasskeyLogin();
      } catch (caught) {
        if (toApiError(caught).code !== 'PASSKEY_BUSY') throw caught;
        await new Promise((resolve) => window.setTimeout(resolve, 150));
        await finishPasskeyLogin();
      }
    } catch (caught) {
      setPasskeyError(toApiError(caught).message);
    } finally {
      setPasskeyLoading(false);
    }
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.splash)}
      headerLabel="Welcome back"
      icon={Shield}
      eyebrow="The welcome back"
      title="Log in to Ride With Me"
      description="Use a passkey for a faster return, or continue with email or Google."
      onSubmit={() => void submit()}
      footer={
        <>
          <Button type="button" loading={passkeyLoading} onClick={() => void continueWithPasskey()}>
            <Fingerprint className="size-5" aria-hidden />
            Continue with Passkey
          </Button>
          {passkeyError ? (
            <p role="alert" className="text-center text-sm text-danger">
              {passkeyError}
            </p>
          ) : null}
          <Button type="submit" variant="secondary" withArrow loading={loading}>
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
      {!passkeysSupported ? (
        <InfoBox icon={Fingerprint} title="Passkeys need a supported device">
          This browser cannot use fingerprint, Face ID, Windows Hello or a device PIN. Email and Google login still work.
        </InfoBox>
      ) : (
        <InfoBox icon={Fingerprint} title="Faster sign-in on this device">
          After you log in once, a passkey can use fingerprint, Face ID, Windows Hello or your device PIN.
        </InfoBox>
      )}
      <TextField
        label="Email address"
        type="email"
        placeholder="you@example.com"
        autoComplete="username webauthn"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={fieldError ?? error?.message ?? googleAction.error?.message}
      />
      <InfoBox icon={Shield} title="Same account, same profile">
        Sign in with a passkey, Google, or a verification code sent to your inbox.
      </InfoBox>
    </StepScreen>
  );
}
