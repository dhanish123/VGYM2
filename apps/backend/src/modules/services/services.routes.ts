import { Router } from 'express';
import { asyncHandler } from '../../middleware/asyncHandler';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as servicesController from './services.controller';
import {
  createServiceSchema,
  serviceIdParamSchema,
  updateServiceSchema,
} from './services.schema';

const router = Router();

router.get('/', asyncHandler(servicesController.list));
router.get('/:id', asyncHandler(servicesController.getOne));

router.post(
  '/',
  authenticate,
  requireRole('ADMIN'),
  validate({ body: createServiceSchema }),
  asyncHandler(servicesController.create)
);

router.put(
  '/:id',
  authenticate,
  requireRole('ADMIN'),
  validate({ params: serviceIdParamSchema, body: updateServiceSchema }),
  asyncHandler(servicesController.update)
);

router.delete(
  '/:id',
  authenticate,
  requireRole('ADMIN'),
  validate({ params: serviceIdParamSchema }),
  asyncHandler(servicesController.remove)
);

export default router;
