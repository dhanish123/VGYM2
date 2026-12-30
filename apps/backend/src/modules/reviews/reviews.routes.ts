import { Router } from 'express';
import { asyncHandler } from '../../middleware/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as reviewsController from './reviews.controller';
import {
  createReviewSchema,
  reviewIdParamSchema,
  updateReviewSchema,
} from './reviews.schema';

const router = Router();

router.get('/service/:serviceId', asyncHandler(reviewsController.listByService));
router.post(
  '/service/:serviceId',
  authenticate,
  validate({ body: createReviewSchema }),
  asyncHandler(reviewsController.create)
);
router.put(
  '/:id',
  authenticate,
  validate({ params: reviewIdParamSchema, body: updateReviewSchema }),
  asyncHandler(reviewsController.update)
);
router.delete(
  '/:id',
  authenticate,
  validate({ params: reviewIdParamSchema }),
  asyncHandler(reviewsController.remove)
);

export default router;
