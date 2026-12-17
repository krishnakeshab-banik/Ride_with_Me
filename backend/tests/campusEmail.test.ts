import { describe, expect, it } from 'vitest';
import { emailMatchesUniversity } from '../src/constants/universities';
import { assertUniversityEmail } from '../src/services/campusEmail';

describe('campus email rules', () => {
  it('accepts a matching university domain', () => {
    expect(emailMatchesUniversity('student@iitb.ac.in', 'iit-bombay')).toBe(true);
  });

  it('rejects a college email from another campus', () => {
    expect(() => assertUniversityEmail('student@iitd.ac.in', 'iit-bombay')).toThrow(/iitb\.ac\.in/);
  });
});
