import { Router, Request, Response } from 'express';
import { asyncHandler } from '../../middleware/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { UnauthorizedError } from '../../utils/AppError';
import * as paymentsService from './payments.service';
import {
  createRazorpayOrderSchema,
  verifyRazorpayPaymentSchema,
} from './payments.schema';

const router = Router();

router.post(
  '/razorpay/create-order',
  authenticate,
  validate({ body: createRazorpayOrderSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError();
    const data = await paymentsService.createRazorpayOrder(req.user.id, req.body);
    res.status(201).json({ success: true, data });
  })
);

router.post(
  '/razorpay/verify',
  authenticate,
  validate({ body: verifyRazorpayPaymentSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError();
    const data = await paymentsService.verifyRazorpayPayment(req.user.id, req.body);
    res.status(200).json({ success: true, data });
  })
);

router.post(
  '/razorpay/webhook',
  asyncHandler(async (req: Request, res: Response) => {
    const signature = String(req.headers['x-razorpay-signature'] || '');
    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    const result = await paymentsService.handleRazorpayWebhook(rawBody, signature);
    res.status(200).json({ success: true, ...result });
  })
);

export default router;
