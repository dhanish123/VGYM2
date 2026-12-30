import { z } from 'zod';

export const createRazorpayOrderSchema = z.object({
  items: z
    .array(
      z.object({
        serviceId: z.string().uuid('Invalid service ID'),
        quantity: z.coerce.number().int().min(1).max(50),
      })
    )
    .min(1, 'At least one item is required'),
  shippingAddress: z.object({
    firstName: z.string().trim().min(1),
    lastName: z.string().trim().min(1),
    email: z.string().trim().email(),
    phone: z.string().trim().min(5),
    address: z.string().trim().min(3),
    city: z.string().trim().min(1),
    zipCode: z.string().trim().min(2),
  }),
});

export const verifyRazorpayPaymentSchema = z.object({
  orderId: z.string().uuid(),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});
