import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PasskeyOffer } from '@/components/auth/PasskeyOffer';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { authService } from '@/services/authService';
import { postLoginPath } from '@/utils/returnPath';

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const { updateDraft } = useOnboarding();
  const [error, setError] = useState<string | null>(null);
  const [offerPasskey, setOfferPasskey] = useState(false);
  const [nextPath, setNextPath] = useState<string>(paths.app);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const session = await authService.completeOAuthCallback();
        if (!active) return;
        setSession(session);
        if (!session.user.onboardingComplete) {
          updateDraft({
            firstName: session.user.firstName,
            lastName: session.user.lastName,
            photoDataUrl: session.user.photoDataUrl,
            generalEmail: session.user.email,
            emailVerified: session.user.emailVerified,
          });
        }
        const destination = postLoginPath(
          session.user.onboardingComplete,
          session.user.onboardingComplete ? paths.app : paths.signupName,
        );
        if (session.user.onboardingComplete && authService.passkeysSupported() && !(await authService.hasRegisteredPasskey())) {
          setNextPath(destination);
          setOfferPasskey(true);
          return;
        }
        navigate(destination, { replace: true });
      } catch (caught) {
        if (!active) return;
        setError(toApiError(caught).message);
      }
    })();

    return () => {
      active = false;
    };
  }, [navigate, setSession, updateDraft]);

  if (error) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink">Couldn’t finish Google sign-in</h1>
        <p className="text-sm text-ink-muted">{error}</p>
        <Button onClick={() => navigate(paths.login, { replace: true })}>Back to login</Button>
      </div>
    );
  }

  return (
    <>
      <PageLoader label="Completing Google sign-in..." />
      {offerPasskey ? <PasskeyOffer onDone={() => navigate(nextPath, { replace: true })} /> : null}
    </>
  );
}
