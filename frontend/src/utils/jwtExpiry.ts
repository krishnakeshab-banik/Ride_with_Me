const decodeBase64Url = (value: string) => {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=');
  if (typeof atob === 'function') return atob(padded);
  return Buffer.from(padded, 'base64').toString('utf8');
};

export const getJwtExpiryMs = (token: string | null | undefined): number | null => {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length < 2 || !parts[1]) return null;
  try {
    const payload = JSON.parse(decodeBase64Url(parts[1])) as { exp?: unknown };
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
};

export const isJwtExpired = (token: string | null | undefined, now = Date.now(), skewMs = 5_000): boolean => {
  const expiresAt = getJwtExpiryMs(token);
  if (expiresAt == null) return false;
  return expiresAt <= now + skewMs;
};
