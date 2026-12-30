import { Router } from 'express';
import { asyncHandler } from '../../middleware/asyncHandler';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as bookingsController from './bookings.controller';
import {
  bookingIdParamSchema,
  createBookingSchema,
  updateBookingStatusSchema,
} from './bookings.schema';

const router = Router();

router.use(authenticate);

router.get('/my', asyncHandler(bookingsController.listMy));
router.post('/', validate({ body: createBookingSchema }), asyncHandler(bookingsController.create));
router.patch(
  '/:id/cancel',
  validate({ params: bookingIdParamSchema }),
  asyncHandler(bookingsController.cancel)
);

router.get('/', requireRole('ADMIN'), asyncHandler(bookingsController.listAll));
router.patch(
  '/:id/status',
  requireRole('ADMIN'),
  validate({ params: bookingIdParamSchema, body: updateBookingStatusSchema }),
  asyncHandler(bookingsController.updateStatus)
);

export default router;
