import { Router } from 'express';
import { asyncHandler } from '../../middleware/asyncHandler';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as trainersController from './trainers.controller';
import {
  createTrainerSchema,
  trainerIdParamSchema,
  updateTrainerSchema,
} from './trainers.schema';

const router = Router();

router.get('/', asyncHandler(trainersController.list));
router.get('/:id', validate({ params: trainerIdParamSchema }), asyncHandler(trainersController.getOne));

router.post(
  '/',
  authenticate,
  requireRole('ADMIN'),
  validate({ body: createTrainerSchema }),
  asyncHandler(trainersController.create)
);

router.put(
  '/:id',
  authenticate,
  requireRole('ADMIN'),
  validate({ params: trainerIdParamSchema, body: updateTrainerSchema }),
  asyncHandler(trainersController.update)
);

router.delete(
  '/:id',
  authenticate,
  requireRole('ADMIN'),
  validate({ params: trainerIdParamSchema }),
  asyncHandler(trainersController.remove)
);

export default router;
