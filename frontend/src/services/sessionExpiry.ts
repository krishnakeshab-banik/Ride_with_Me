import { disconnectSocket } from '@/services/socketClient';
import { sessionStore } from '@/services/sessionStore';
import { tokenStorage } from '@/services/tokenStorage';
import { rememberReturnPath } from '@/utils/returnPath';

export type SessionExpiryReason = 'inactivity' | 'expired' | 'unauthorized';

export const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000;
const EXPIRED_KEY = 'rwm.sessionExpired';
const REASON_KEY = 'rwm.sessionExpiredReason';

type Listener = () => void;

const readFlag = () => {
  try {
    return sessionStorage.getItem(EXPIRED_KEY) === '1';
  } catch {
    return false;
  }
};

const readReason = (): SessionExpiryReason | null => {
  try {
    const value = sessionStorage.getItem(REASON_KEY);
    return value === 'inactivity' || value === 'expired' || value === 'unauthorized' ? value : null;
  } catch {
    return null;
  }
};

let expired = readFlag();
let reason: SessionExpiryReason | null = readReason();
const listeners = new Set<Listener>();

const notify = () => {
  for (const listener of listeners) listener();
};

export const sessionExpiry = {
  isExpired: () => expired,
  getReason: () => reason,
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  trigger(nextReason: SessionExpiryReason, destination?: string) {
    if (expired) return false;
    if (!sessionStore.getSession() && !tokenStorage.get()) return false;
    expired = true;
    reason = nextReason;
    rememberReturnPath(destination ?? currentDestination());
    tokenStorage.clear();
    disconnectSocket();
    try {
      sessionStorage.setItem(EXPIRED_KEY, '1');
      sessionStorage.setItem(REASON_KEY, nextReason);
    } catch {
      /* session storage can be unavailable */
    }
    notify();
    return true;
  },
  reset() {
    expired = false;
    reason = null;
    try {
      sessionStorage.removeItem(EXPIRED_KEY);
      sessionStorage.removeItem(REASON_KEY);
    } catch {
      /* session storage can be unavailable */
    }
    notify();
  },
};

export const currentDestination = () => {
  if (typeof window === 'undefined') return '';
  return `${window.location.pathname}${window.location.search}${window.location.hash}`;
};

export const isPublicAuthRequest = (url = '') => {
  const path = url.split('?')[0] ?? url;
  return (
    path.includes('/auth/otp/') ||
    path.includes('/auth/email-login/') ||
    path.includes('/auth/email-otp/') ||
    path.includes('/health')
  );
};

export const shouldHandleAuthFailure = (pathname = currentDestination()) => {
  if (pathname.startsWith('/login') || pathname.startsWith('/auth/callback')) return false;
  if (pathname === '/signup/phone' || pathname === '/signup/otp') return false;
  return Boolean(sessionStore.getSession() || tokenStorage.get() || expired);
};
