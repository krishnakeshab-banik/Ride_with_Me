import { describe, expect, it } from 'vitest';
import { isValidEmail, maskEmail } from './email';

describe('email helpers', () => {
  it('validates a basic address', () => {
    expect(isValidEmail('aarav@iitd.ac.in')).toBe(true);
    expect(isValidEmail('not-an-email')).toBe(false);
  });

  it('masks the local part', () => {
    expect(maskEmail('aarav@iitd.ac.in')).toBe('aa•••@iitd.ac.in');
  });
});
