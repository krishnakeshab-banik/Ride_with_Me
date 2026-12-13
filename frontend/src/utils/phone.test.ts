import { describe, expect, it } from 'vitest';
import { formatPhone, isValidIndianMobile, normalisePhone } from './phone';

describe('phone helpers', () => {
  it('keeps the last 10 digits', () => {
    expect(normalisePhone('+91 98765 43210')).toBe('9876543210');
  });

  it('accepts Indian mobile numbers starting 6-9', () => {
    expect(isValidIndianMobile('9876543210')).toBe(true);
    expect(isValidIndianMobile('5876543210')).toBe(false);
    expect(isValidIndianMobile('98765')).toBe(false);
  });

  it('formats numbers with a space after five digits', () => {
    expect(formatPhone('9876543210')).toBe('98765 43210');
  });
});
