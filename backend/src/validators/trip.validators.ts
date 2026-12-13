import { z } from 'zod';

export const tripParamsSchema = z.object({
  groupId: z.string().min(1),
});

export const cancelTripSchema = z.object({
  reason: z.string().max(200).optional(),
});

export const splitSchema = z.object({
  fare: z.number().int().positive(),
});

export const paidSchema = z.object({
  memberId: z.string().min(1),
});

export const ratingsSchema = z.object({
  ratings: z
    .array(
      z.object({
        userId: z.string().min(1),
        stars: z.number().int().min(1).max(5),
      }),
    )
    .min(1),
});
