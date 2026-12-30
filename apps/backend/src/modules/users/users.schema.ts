import { z } from 'zod';

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(1).max(100).optional(),
  lastName: z.string().trim().min(1).max(100).optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  membershipType: z.enum(['basic', 'standard', 'premium']).optional(),
  avatarUrl: z.string().url().max(500).nullable().optional(),
});

export const updateRoleSchema = z.object({
  role: z.enum(['USER', 'ADMIN']),
});

export const updateStatusSchema = z.object({
  isActive: z.boolean(),
});

export const userIdParamSchema = z.object({
  id: z.string().uuid('Invalid user ID'),
});
