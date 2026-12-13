const ACCESS_TOKEN_KEY = 'rwm.accessToken';

/**
 * Access-token persistence behind a small interface so it can be swapped for
 * httpOnly-cookie sessions if the backend adopts them.
 */
export const tokenStorage = {
  get: (): string | null => sessionStorage.getItem(ACCESS_TOKEN_KEY),
  set: (token: string): void => sessionStorage.setItem(ACCESS_TOKEN_KEY, token),
  clear: (): void => sessionStorage.removeItem(ACCESS_TOKEN_KEY),
};
