import { Router, Request, Response } from 'express';
import { asyncHandler } from '../../middleware/asyncHandler';
import { authenticate, requireRole } from '../../middleware/auth';
import * as adminService from './admin.service';

const router = Router();

router.use(authenticate, requireRole('ADMIN'));

router.get(
  '/analytics/summary',
  asyncHandler(async (_req: Request, res: Response) => {
    const summary = await adminService.getAdminAnalyticsSummary();
    res.status(200).json({ success: true, data: summary });
  })
);

export default router;
