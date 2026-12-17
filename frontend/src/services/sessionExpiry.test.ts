import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sessionExpiry } from './sessionExpiry';
import { sessionStore } from './sessionStore';
import { tokenStorage } from './tokenStorage';

vi.mock('./socketClient', () => ({
  disconnectSocket: vi.fn(),
}));

const memory = new Map<string, string>();

beforeEach(() => {
  memory.clear();
  sessionExpiry.reset();
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
      removeItem: (key: string) => {
        memory.delete(key);
      },
    },
  });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => memory.get(`local:${key}`) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(`local:${key}`, value);
      },
      removeItem: (key: string) => {
        memory.delete(`local:${key}`);
      },
    },
  });
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { location: { pathname: '/app/explore', search: '', hash: '' } },
  });
});

describe('session expiry', () => {
  it('triggers only once while a session exists', () => {
    sessionStore.setSession({
      token: 'token',
      user: {
        id: 'student-1',
        phone: '',
        firstName: 'Aarav',
        lastName: 'Shah',
        photoDataUrl: null,
        community: 'general',
        universityName: null,
        degreeLabel: null,
        programmeLabel: null,
        academicYear: null,
        email: 'aarav@example.com',
        emailVerified: true,
        campusEmail: null,
        campusVerified: false,
        usualDestination: null,
        onboardingComplete: true,
      },
    });
    tokenStorage.set('token');

    expect(sessionExpiry.trigger('unauthorized')).toBe(true);
    expect(sessionExpiry.trigger('expired')).toBe(false);
    expect(sessionExpiry.isExpired()).toBe(true);
    expect(tokenStorage.get()).toBeNull();
  });
});
