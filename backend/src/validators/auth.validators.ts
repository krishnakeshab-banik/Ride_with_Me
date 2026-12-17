import { z } from 'zod';

export const requestPhoneOtpSchema = z.object({
  phone: z.string().trim().min(10, 'Enter a valid 10-digit mobile number.'),
  purpose: z.enum(['signup', 'login']),
});

export const verifyPhoneOtpSchema = z.object({
  phone: z.string().trim().min(10, 'Enter a valid 10-digit mobile number.'),
  code: z.string().trim().length(6, 'Enter the 6-digit verification code.'),
});

export const requestEmailAuthOtpSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  purpose: z.enum(['signup', 'login']),
});

export const verifyEmailAuthOtpSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  code: z.string().trim().length(6, 'Enter the 6-digit verification code.'),
});

export const requestEmailOtpSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  community: z.enum(['university', 'general']),
  universityId: z.string().trim().optional(),
});

export const verifyEmailOtpSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  code: z.string().trim().length(6, 'Enter the 6-digit verification code.'),
});

export const completeOnboardingSchema = z.object({
  phone: z.string().optional(),
  phoneVerified: z.boolean().optional(),
  firstName: z.string().trim().min(1, 'First name is required.'),
  lastName: z.string().trim().min(1, 'Last name is required.'),
  photoDataUrl: z.string().nullable().default(null),
  community: z.enum(['university', 'general']).nullable().default('general'),
  study: z
    .object({
      universityId: z.string().default(''),
      degreeId: z.string().default(''),
      programmeId: z.string().default(''),
      academicYear: z.enum(['year-1', 'year-2', 'year-3', 'year-4']).default('year-1'),
      graduationYear: z.string().default(''),
    })
    .optional(),
  universityEmail: z.string().default(''),
  generalEmail: z.string().default(''),
  emailVerified: z.boolean().default(false),
  preferences: z.record(z.string(), z.unknown()).optional(),
  savedPlace: z.record(z.string(), z.unknown()).nullable().optional(),
  usualDestination: z.string().nullable().optional(),
  notifications: z.record(z.string(), z.unknown()).optional(),
});

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(1, 'Enter your first and last name.'),
  lastName: z.string().trim().min(1, 'Enter your first and last name.'),
  photoDataUrl: z.string().nullable(),
  programmeLabel: z.string().nullable(),
  academicYear: z.enum(['year-1', 'year-2', 'year-3', 'year-4']).nullable(),
});

export const updateUniversityVerificationSchema = z.object({
  universityId: z.string().trim().min(1, 'Choose a listed university.'),
  email: z.string().trim().email('Enter a valid email address.'),
});

export const updateCommunitySchema = z.object({
  community: z.enum(['university', 'general']),
});
