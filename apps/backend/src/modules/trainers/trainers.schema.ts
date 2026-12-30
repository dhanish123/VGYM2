import { z } from 'zod';

export const createTrainerSchema = z.object({
  name: z.string().trim().min(2).max(150),
  specialty: z.string().trim().min(2).max(150),
  experienceYears: z.coerce.number().int().min(0).default(1),
  hourlyRate: z.coerce.number().nonnegative(),
  rating: z.coerce.number().min(0).max(5).default(5),
  availability: z.array(z.string()).optional(),
  imageUrl: z.string().url().max(500).nullable().optional(),
  audioUrl: z.string().url().max(500).nullable().optional(),
  isActive: z.boolean().default(true),
});

export const updateTrainerSchema = createTrainerSchema.partial();

export const trainerIdParamSchema = z.object({
  id: z.string().uuid('Invalid trainer ID'),
});
