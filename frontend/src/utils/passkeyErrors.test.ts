import { describe, expect, it } from 'vitest';
import { mapPasskeyError } from './passkeyErrors';

describe('passkey error mapping', () => {
  it('explains a cancelled ceremony', () => {
    expect(mapPasskeyError({ name: 'NotAllowedError', message: 'The operation was cancelled' }, 'fallback').code).toBe(
      'PASSKEY_CANCELLED',
    );
  });

  it('explains a missing passkey', () => {
    expect(mapPasskeyError({ code: 'webauthn_credential_not_found', message: 'not found' }, 'fallback').code).toBe(
      'PASSKEY_NOT_FOUND',
    );
  });

  it('asks the user to retry after a challenge expires', () => {
    expect(mapPasskeyError({ code: 'webauthn_challenge_expired', message: 'challenge expired' }, 'fallback').code).toBe(
      'PASSKEY_EXPIRED',
    );
  });

  it('falls back when passkeys are disabled for the project', () => {
    expect(mapPasskeyError({ code: 'passkey_disabled', message: 'Passkeys are disabled' }, 'fallback').code).toBe(
      'PASSKEY_UNAVAILABLE',
    );
  });

  it('explains a pending WebAuthn request', () => {
    expect(
      mapPasskeyError(
        {
          name: 'OperationError',
          code: 'ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY',
          message: 'a Non-Webauthn related error has occurred',
          cause: { name: 'OperationError', message: 'A request is already pending.' },
        },
        'fallback',
      ).code,
    ).toBe('PASSKEY_BUSY');
  });
});
