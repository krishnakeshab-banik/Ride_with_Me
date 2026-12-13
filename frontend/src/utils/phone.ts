import { COUNTRY_CODE, PHONE_DIGITS } from '@/constants/onboarding';

export const digitsOnly = (value: string): string => value.replace(/\D/g, '');

export const normalisePhone = (value: string): string => digitsOnly(value).slice(-PHONE_DIGITS);

export const isValidIndianMobile = (value: string): boolean => /^[6-9]\d{9}$/.test(normalisePhone(value));

/** Formats 10 digits as `98765 43210`. */
export const formatPhone = (value: string): string => {
  const digits = normalisePhone(value);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)} ${digits.slice(5)}`;
};

export const formatPhoneWithCode = (value: string): string => `${COUNTRY_CODE} ${formatPhone(value)}`;
