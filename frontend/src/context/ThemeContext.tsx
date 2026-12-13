import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';
import { themeStore } from '@/services/themeStore';
import type { AppTheme } from '@/types/theme';

interface ThemeContextValue {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [theme, setThemeState] = useState<AppTheme>('day');

  useEffect(() => {
    setThemeState(user?.onboardingComplete ? themeStore.get(user.id) : 'day');
  }, [user?.id, user?.onboardingComplete]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme: (next) => {
        if (!user?.onboardingComplete) return;
        themeStore.set(user.id, next);
        setThemeState(next);
      },
    }),
    [theme, user],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside ThemeProvider');
  return context;
};
