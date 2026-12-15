import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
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
  if (user?.onboardingComplete) return <Navigate to={paths.app} replace />;
  return <Outlet />;
}
