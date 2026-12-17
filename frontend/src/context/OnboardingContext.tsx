import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { sessionStore } from '@/services/sessionStore';
import type { OnboardingDraft } from '@/types/onboarding';
import { emptyDraft } from './onboardingDraft';

interface OnboardingContextValue {
  draft: OnboardingDraft;
  updateDraft: (patch: Partial<OnboardingDraft>) => void;
  resetDraft: () => void;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<OnboardingDraft>(() => ({
    ...emptyDraft(),
    ...(sessionStore.getDraft<OnboardingDraft>() ?? {}),
  }));

  const value = useMemo<OnboardingContextValue>(
    () => ({
      draft,
      updateDraft: (patch) => {
        setDraft((current) => {
          const next = { ...current, ...patch };
          sessionStore.setDraft(next);
          return next;
        });
      },
      resetDraft: () => {
        sessionStore.clearDraft();
        setDraft(emptyDraft());
      },
    }),
    [draft],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export const useOnboarding = (): OnboardingContextValue => {
  const context = useContext(OnboardingContext);
  if (!context) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return context;
};
