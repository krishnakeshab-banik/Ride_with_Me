import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { authService } from '@/services/authService';
import { sessionExpiry } from '@/services/sessionExpiry';
import { supabase } from '@/services/supabaseClient';
import { tokenStorage } from '@/services/tokenStorage';
import type { AuthSession, SessionUser } from '@/types/onboarding';

const restoreSession = (): AuthSession | null => {
  const session = authService.getSession();
  if (sessionExpiry.isExpired() && !session) {
    sessionExpiry.reset();
  }
  if (sessionExpiry.isExpired()) {
    tokenStorage.clear();
    return session;
  }
  if (session?.token && !tokenStorage.get()) tokenStorage.set(session.token);
  if (supabase && session?.token && session.refreshToken) {
    void supabase.auth.setSession({
      access_token: session.token,
      refresh_token: session.refreshToken,
    });
  }
  return session;
};

interface AuthContextValue {
  session: AuthSession | null;
  user: SessionUser | null;
  setSession: (session: AuthSession | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(restoreSession);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      setSession: (next) => {
        if (next) sessionExpiry.reset();
        setSessionState(next);
      },
      logout: () => {
        sessionExpiry.reset();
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
