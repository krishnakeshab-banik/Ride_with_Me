import { z } from 'zod';

export const groupParamsSchema = z.object({
  groupId: z.string().min(1),
});

export const contactParamsSchema = z.object({
  groupId: z.string().min(1),
  contactId: z.string().min(1),
});

export const seatsSchema = z.object({
  seats: z.number().int().min(1).max(6),
});

export const inviteSchema = z.object({
  toRequestId: z.string().min(1),
});

export const messageSchema = z.object({
  body: z.string().min(1).max(1000),
});

export const contactRequestSchema = z.object({
  toUserId: z.string().min(1),
});

export const revokeSchema = z.object({
  viewerUserId: z.string().min(1),
});
