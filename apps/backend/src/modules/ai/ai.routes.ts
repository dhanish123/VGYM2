import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { asyncHandler } from '../../middleware/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as aiService from './ai.service';
import { chatRequestSchema, recommendationsRequestSchema } from './ai.schema';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    code: 'TOO_MANY_REQUESTS',
    message: 'AI rate limit exceeded. Please wait a moment.',
  },
});

router.use(authenticate, aiLimiter);

router.post(
  '/chat',
  validate({ body: chatRequestSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const data = await aiService.generateChatReply(
      req.user?.id,
      req.body.message,
      req.body.history
    );
    res.status(200).json({ success: true, data });
  })
);

router.post(
  '/recommendations',
  validate({ body: recommendationsRequestSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const data = await aiService.generateFitnessRecommendations(req.user?.id, req.body);
    res.status(200).json({ success: true, data });
  })
);

export default router;
