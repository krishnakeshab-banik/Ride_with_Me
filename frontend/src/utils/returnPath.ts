const RETURN_PATH_KEY = 'rwm.returnTo';

const AUTH_PREFIXES = ['/login', '/signup', '/auth/callback', '/welcome'];

export const isSafeReturnPath = (value: string | null | undefined): value is string => {
  if (!value) return false;
  if (!value.startsWith('/') || value.startsWith('//')) return false;
  if (value.includes('\\') || value.includes('://')) return false;
  const pathname = value.split('?')[0]?.split('#')[0] ?? '';
  if (pathname === '/' || AUTH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return false;
  }
  return pathname.startsWith('/app') || pathname.startsWith('/signup');
};

export const rememberReturnPath = (value: string | null | undefined) => {
  if (!isSafeReturnPath(value)) return;
  try {
    sessionStorage.setItem(RETURN_PATH_KEY, value);
  } catch {
    /* session storage can be unavailable */
  }
};

export const peekReturnPath = (): string | null => {
  try {
    const value = sessionStorage.getItem(RETURN_PATH_KEY);
    return isSafeReturnPath(value) ? value : null;
  } catch {
    return null;
  }
};

export const consumeReturnPath = (): string | null => {
  const value = peekReturnPath();
  try {
    sessionStorage.removeItem(RETURN_PATH_KEY);
  } catch {
    /* session storage can be unavailable */
  }
  return value;
};

export const postLoginPath = (onboardingComplete: boolean, fallback: string): string => {
  if (!onboardingComplete) return fallback;
  const next = peekReturnPath() ?? fallback;
  consumeReturnPath();
  return isSafeReturnPath(next) ? next : fallback;
};
