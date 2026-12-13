import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { authService } from '@/services/authService';
import type { AuthSession, SessionUser } from '@/types/onboarding';

interface AuthContextValue {
  session: AuthSession | null;
  user: SessionUser | null;
  setSession: (session: AuthSession | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(() => authService.getSession());

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      setSession: setSessionState,
      logout: () => {
        authService.logout();
        setSessionState(null);
      },
    }),
    [session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};
