import { Router } from 'express';
import { asyncHandler } from '../../middleware/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { uploadSingleFile } from '../../middleware/upload';
import * as uploadsController from './uploads.controller';

const router = Router();

router.use(authenticate);

router.post('/', uploadSingleFile, asyncHandler(uploadsController.upload));
router.get('/my', asyncHandler(uploadsController.listMy));
router.get('/:id/url', asyncHandler(uploadsController.getDownloadUrl));
router.delete('/:id', asyncHandler(uploadsController.remove));

export default router;
