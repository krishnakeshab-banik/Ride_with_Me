import { describe, expect, it } from 'vitest';
import { getJwtExpiryMs, isJwtExpired } from './jwtExpiry';

const tokenWithExp = (exp: number) => {
  const payload = Buffer.from(JSON.stringify({ exp }), 'utf8').toString('base64url');
  return `header.${payload}.sig`;
};

describe('jwt expiry helpers', () => {
  it('reads the exp claim', () => {
    expect(getJwtExpiryMs(tokenWithExp(1_700_000_000))).toBe(1_700_000_000_000);
  });

  it('treats a past exp as expired', () => {
    expect(isJwtExpired(tokenWithExp(1), 2_000)).toBe(true);
    expect(isJwtExpired('not-a-jwt', 2_000)).toBe(false);
  });
});
