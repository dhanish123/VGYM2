import { Router } from 'express';
import { asyncHandler } from '../../middleware/asyncHandler';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as usersController from './users.controller';
import {
  updateProfileSchema,
  updateRoleSchema,
  updateStatusSchema,
  userIdParamSchema,
} from './users.schema';

const router = Router();

router.use(authenticate);

router.get('/me', asyncHandler(usersController.getMe));
router.patch('/me', validate({ body: updateProfileSchema }), asyncHandler(usersController.updateMe));

router.get('/', requireRole('ADMIN'), asyncHandler(usersController.listUsers));
router.patch(
  '/:id/role',
  requireRole('ADMIN'),
  validate({ params: userIdParamSchema, body: updateRoleSchema }),
  asyncHandler(usersController.updateRole)
);
router.patch(
  '/:id/status',
  requireRole('ADMIN'),
  validate({ params: userIdParamSchema, body: updateStatusSchema }),
  asyncHandler(usersController.updateStatus)
);

export default router;
