import type { AuthSession } from '@/types/onboarding';

const SESSION_KEY = 'rwm.session';
const USERS_KEY = 'rwm.users';
const DRAFT_KEY = 'rwm.onboardingDraft';

const readJson = <T>(key: string): T | null => {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

export const sessionStore = {
  getSession: (): AuthSession | null => readJson<AuthSession>(SESSION_KEY),
  setSession: (session: AuthSession): void => localStorage.setItem(SESSION_KEY, JSON.stringify(session)),
  clearSession: (): void => localStorage.removeItem(SESSION_KEY),

  getUsers: (): Record<string, AuthSession['user']> => readJson(USERS_KEY) ?? {},
  setUsers: (users: Record<string, AuthSession['user']>): void =>
    localStorage.setItem(USERS_KEY, JSON.stringify(users)),

  getDraft: <T>(): T | null => readJson<T>(DRAFT_KEY),
  setDraft: (draft: unknown): void => localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)),
  clearDraft: (): void => localStorage.removeItem(DRAFT_KEY),
};
