import { Router, Request, Response } from 'express';
import { asyncHandler } from '../../middleware/asyncHandler';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { UnauthorizedError } from '../../utils/AppError';
import * as ordersService from './orders.service';

const router = Router();

router.use(authenticate);

router.get(
  '/my',
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError();
    const orders = await ordersService.listMyOrders(req.user.id);
    res.status(200).json({ success: true, data: orders });
  })
);

router.get(
  '/',
  requireRole('ADMIN'),
  asyncHandler(async (_req: Request, res: Response) => {
    const orders = await ordersService.listAllOrders();
    res.status(200).json({ success: true, data: orders });
  })
);

router.patch(
  '/:id/status',
  requireRole('ADMIN'),
  validate({ body: ordersService.updateOrderStatusSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const updated = await ordersService.updateOrderStatus(
      String(req.params.id),
      req.body.status
    );
    res.status(200).json({ success: true, data: updated });
  })
);

export default router;
