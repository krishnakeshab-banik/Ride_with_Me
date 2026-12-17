import { z } from 'zod';

export const requesterSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  photoDataUrl: z.string().nullable(),
  community: z.enum(['university', 'general']),
  universityName: z.string().nullable(),
  emailVerified: z.boolean(),
  programmeLabel: z.string().nullable().optional(),
  academicYear: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
});

export const createRequestSchema = z.object({
  requester: requesterSchema,
  pickup: z.string().min(1),
  destination: z.string().min(1),
  date: z.string().min(1),
  departure: z.string().regex(/^\d{1,2}:\d{2}$/),
  flexibilityMinutes: z.number().int().positive(),
  seats: z.number().int().min(1).max(6),
  transport: z.string().nullable().optional(),
});

export const startSearchSchema = z.object({
  requester: requesterSchema,
});

export const browseQuerySchema = z.object({
  query: z.string().optional(),
  destination: z.string().optional(),
  date: z.string().optional(),
  departure: z.string().optional(),
  departureWindow: z.string().optional(),
  pickup: z.string().optional(),
  pickupDistance: z.string().optional(),
  community: z.enum(['university', 'general', 'verified', '']).optional(),
  seats: z.coerce.number().int().positive().optional(),
  transport: z.string().optional(),
  sort: z.enum(['compatibility', 'departure', 'seats']).optional(),
});

export const invitationSchema = z.object({
  toRequestId: z.string().min(1),
});

export const invitationParamsSchema = z.object({
  invitationId: z.string().min(1),
});

export const searchParamsSchema = z.object({
  searchId: z.string().min(1),
});

export const partnerParamsSchema = z.object({
  requestId: z.string().min(1),
});
