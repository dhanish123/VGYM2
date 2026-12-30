import { z } from 'zod';

export const createServiceSchema = z.object({
  title: z.string().trim().min(2).max(200),
  slug: z.string().trim().min(2).max(220).optional(),
  description: z.string().trim().min(5),
  category: z.string().trim().min(2).max(100),
  price: z.coerce.number().nonnegative(),
  imageUrl: z.string().url().max(500).nullable().optional(),
  stock: z.coerce.number().int().nonnegative().default(10),
  features: z.array(z.string()).optional(),
  isActive: z.boolean().default(true),
});

export const updateServiceSchema = createServiceSchema.partial();

export const serviceIdParamSchema = z.object({
  id: z.string().uuid('Invalid service ID'),
});
