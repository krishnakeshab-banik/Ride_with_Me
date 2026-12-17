import { Navigate, Outlet, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
import { isSafeReturnPath, peekReturnPath } from '@/utils/returnPath';
import { paths } from './paths';

export function RequirePhoneVerified() {
  const { draft } = useOnboarding();
  const { user } = useAuth();
  if (!draft.phoneVerified && !draft.emailVerified && !user) return <Navigate to={paths.signupPhone} replace />;
  return <Outlet />;
}

export function RequireCompletedOnboarding() {
  const { user } = useAuth();
  if (!user?.onboardingComplete) return <Navigate to={paths.splash} replace />;
  return <Outlet />;
}

export function RedirectIfAuthenticated() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  if (user?.onboardingComplete) {
    const next = searchParams.get('next') || peekReturnPath();
    return <Navigate to={isSafeReturnPath(next) ? next : paths.app} replace />;
  }
  return <Outlet />;
}
