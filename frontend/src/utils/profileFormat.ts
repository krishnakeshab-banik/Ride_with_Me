import { ACADEMIC_YEAR_OPTIONS, PROGRAMME_OPTIONS } from '@/constants/onboarding';
import type { AcademicYear, SessionUser } from '@/types/onboarding';

const YEAR_LABELS: Record<AcademicYear, string> = {
  'year-1': '1st year',
  'year-2': '2nd year',
  'year-3': '3rd year',
  'year-4': '4th year',
};

export const academicYearLabel = (year: AcademicYear | null): string | null => (year ? YEAR_LABELS[year] : null);

export const programmeDisplayName = (value: string | null): string | null => {
  if (!value) return null;
  return PROGRAMME_OPTIONS.find((option) => option.value === value || option.label === value)?.label ?? value;
};

export const programmeIdFrom = (value: string | null): string => {
  if (!value) return '';
  return PROGRAMME_OPTIONS.find((option) => option.value === value || option.label === value)?.value ?? value;
};

export const profileSubtitle = (user: SessionUser): string => {
  if (user.community !== 'university') return 'General Community';
  return [user.universityName, user.degreeLabel, academicYearLabel(user.academicYear)].filter(Boolean).join(' · ');
};

export const academicYearOptionLabel = (year: AcademicYear | null): string =>
  ACADEMIC_YEAR_OPTIONS.find((option) => option.value === year)?.label ?? '';
