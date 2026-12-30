import { z } from 'zod';

export const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5).default(5),
  comment: z.string().trim().min(1, 'Comment is required').max(2000),
});

export const updateReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5).optional(),
  comment: z.string().trim().min(1).max(2000).optional(),
});

export const reviewIdParamSchema = z.object({
  id: z.string().uuid('Invalid review ID'),
});
