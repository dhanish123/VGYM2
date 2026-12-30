import { z } from 'zod';

export const createBookingSchema = z.object({
  trainerId: z.string().uuid('Invalid trainer ID'),
  sessionType: z.string().trim().min(2).max(100),
  startTime: z.string().datetime({ message: 'Valid ISO startTime is required' }),
  endTime: z.string().datetime({ message: 'Valid ISO endTime is required' }),
  notes: z.string().trim().max(1000).optional(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED']),
});

export const bookingIdParamSchema = z.object({
  id: z.string().uuid('Invalid booking ID'),
});
