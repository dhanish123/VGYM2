import { Request, Response } from 'express';
import { UnauthorizedError } from '../../utils/AppError';
import * as reviewsService from './reviews.service';

export async function listByService(req: Request, res: Response) {
  const items = await reviewsService.listReviewsByService(String(req.params.serviceId));
  res.status(200).json({ success: true, data: items });
}

export async function create(req: Request, res: Response) {
  if (!req.user) throw new UnauthorizedError();
  const item = await reviewsService.createReview(
    req.user.id,
    String(req.params.serviceId),
    req.body
  );
  res.status(201).json({ success: true, data: item });
}

export async function update(req: Request, res: Response) {
  if (!req.user) throw new UnauthorizedError();
  const item = await reviewsService.updateReview(
    String(req.params.id),
    req.user.id,
    req.user.role,
    req.body
  );
  res.status(200).json({ success: true, data: item });
}

export async function remove(req: Request, res: Response) {
  if (!req.user) throw new UnauthorizedError();
  await reviewsService.deleteReview(String(req.params.id), req.user.id, req.user.role);
  res.status(200).json({ success: true, message: 'Review deleted' });
}
