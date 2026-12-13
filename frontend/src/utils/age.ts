import { MIN_AGE } from '@/constants/onboarding';
import type { BirthDate } from '@/types/onboarding';

export const daysInMonth = (month: number, year: number): number => new Date(year, month, 0).getDate();

export const parseBirthDate = (birthDate: BirthDate): Date | null => {
  const day = Number(birthDate.day);
  const month = Number(birthDate.month);
  const year = Number(birthDate.year);
  if (!day || !month || !year) return null;
  if (day < 1 || day > daysInMonth(month, year)) return null;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
};

export const getAge = (birthDate: BirthDate, today = new Date()): number | null => {
  const date = parseBirthDate(birthDate);
  if (!date) return null;
  let age = today.getFullYear() - date.getFullYear();
  const monthDelta = today.getMonth() - date.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < date.getDate())) age -= 1;
  return age;
};

export const isAdult = (birthDate: BirthDate, today = new Date()): boolean => {
  const age = getAge(birthDate, today);
  return age !== null && age >= MIN_AGE;
};
