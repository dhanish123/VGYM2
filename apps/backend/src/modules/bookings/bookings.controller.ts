import { Request, Response } from 'express';
import { UnauthorizedError } from '../../utils/AppError';
import * as bookingsService from './bookings.service';

export async function listMy(req: Request, res: Response) {
  if (!req.user) throw new UnauthorizedError();
  const items = await bookingsService.listMyBookings(req.user.id);
  res.status(200).json({ success: true, data: items });
}

export async function listAll(_req: Request, res: Response) {
  const items = await bookingsService.listAllBookings();
  res.status(200).json({ success: true, data: items });
}

export async function create(req: Request, res: Response) {
  if (!req.user) throw new UnauthorizedError();
  const item = await bookingsService.createBooking(req.user.id, req.body);
  res.status(201).json({ success: true, data: item });
}

export async function cancel(req: Request, res: Response) {
  if (!req.user) throw new UnauthorizedError();
  const item = await bookingsService.cancelMyBooking(String(req.params.id), req.user.id);
  res.status(200).json({ success: true, data: item });
}

export async function updateStatus(req: Request, res: Response) {
  const item = await bookingsService.updateBookingStatus(
    String(req.params.id),
    req.body.status
  );
  res.status(200).json({ success: true, data: item });
}
