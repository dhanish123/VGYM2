import { z } from 'zod';

export const chatRequestSchema = z.object({
  message: z.string().trim().min(1, 'Message is required').max(2000),
  history: z
    .array(
      z.object({
        sender: z.enum(['user', 'bot']),
        text: z.string().max(2000),
      })
    )
    .max(20)
    .optional(),
});

export const recommendationsRequestSchema = z.object({
  score: z.number().min(0).max(100),
  goal: z.string().trim().max(200).optional(),
  experienceLevel: z.string().trim().max(100).optional(),
});
