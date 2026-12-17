import { ApiError } from '@/services/ApiError';

const messageOf = (error: unknown) => {
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message;
  }
  return '';
};

const nameOf = (error: unknown) => {
  if (error && typeof error === 'object' && 'name' in error && typeof error.name === 'string') {
    return error.name;
  }
  return '';
};

const causeOf = (error: unknown) => {
  if (error && typeof error === 'object' && 'cause' in error) {
    return (error as { cause?: unknown }).cause;
  }
  return undefined;
};

const codeOf = (error: unknown) => {
  if (error && typeof error === 'object') {
    const value = error as { code?: string; error_code?: string; name?: string };
    return value.code ?? value.error_code ?? value.name ?? '';
  }
  return '';
};

export const mapPasskeyError = (error: unknown, fallback: string): ApiError => {
  if (error instanceof ApiError) return error;

  const cause = causeOf(error);
  const code = codeOf(error);
  const message = messageOf(error);
  const details = `${code} ${message} ${nameOf(error)} ${nameOf(cause)} ${messageOf(cause)}`;

  if (/abort|cancel|notallowed|ERROR_CEREMONY_ABORTED/i.test(details)) {
    return new ApiError('PASSKEY_CANCELLED', 'Passkey sign-in was cancelled. You can try again or use email instead.', 400);
  }
  if (/notsupported|ERROR_AUTHENTICATOR/i.test(details)) {
    return new ApiError(
      'PASSKEY_UNSUPPORTED',
      'This device or browser does not support passkeys. Use email or Google instead.',
      400,
    );
  }
  if (/challenge_expired|webauthn_challenge_expired/i.test(details)) {
    return new ApiError('PASSKEY_EXPIRED', 'The passkey request expired. Try Continue with Passkey again.', 400);
  }
  if (/not.?found|no.?credential|credential_not_found|webauthn_credential_not_found/i.test(details)) {
    return new ApiError(
      'PASSKEY_NOT_FOUND',
      'No passkey is saved for this account yet. Log in with email or Google, then add a passkey.',
      404,
    );
  }
  if (/already pending|operationerror|non-webauthn related error/i.test(details)) {
    return new ApiError(
      'PASSKEY_BUSY',
      'The passkey prompt could not start because another request was still open. Try Continue with Passkey again.',
      409,
    );
  }
  if (/passkey_disabled|passkeys?.*(disabled|not enabled)|webauthn.*(disabled|not enabled)/i.test(details)) {
    return new ApiError(
      'PASSKEY_UNAVAILABLE',
      'Passkey sign-in is not available yet. Use email or Google instead.',
      503,
    );
  }
  if (/failed to fetch|networkerror|load failed|err_network/i.test(details)) {
    return new ApiError(
      'PASSKEY_NETWORK',
      'Could not reach the passkey service. Check your connection, or use email instead.',
      503,
    );
  }

  return new ApiError('PASSKEY_FAILED', message || fallback, 400);
};
