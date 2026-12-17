import { describe, expect, it } from 'vitest';
import { isSafeReturnPath, postLoginPath } from './returnPath';

describe('return path helpers', () => {
  it('accepts in-app destinations and rejects auth pages', () => {
    expect(isSafeReturnPath('/app/explore')).toBe(true);
    expect(isSafeReturnPath('/app/trips/group-1/split')).toBe(true);
    expect(isSafeReturnPath('/login')).toBe(false);
    expect(isSafeReturnPath('https://example.com/app')).toBe(false);
    expect(isSafeReturnPath('//evil.example/app')).toBe(false);
  });

  it('falls back when onboarding is incomplete', () => {
    expect(postLoginPath(false, '/signup/name')).toBe('/signup/name');
  });
});
