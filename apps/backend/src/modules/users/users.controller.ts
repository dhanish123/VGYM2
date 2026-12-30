import { Request, Response } from 'express';
import { UnauthorizedError } from '../../utils/AppError';
import * as usersService from './users.service';

export async function getMe(req: Request, res: Response) {
  if (!req.user) throw new UnauthorizedError();
  const user = await usersService.getUserById(req.user.id);
  res.status(200).json({ success: true, data: user });
}

export async function updateMe(req: Request, res: Response) {
  if (!req.user) throw new UnauthorizedError();
  const user = await usersService.updateProfile(req.user.id, req.body);
  res.status(200).json({ success: true, data: user });
}

export async function listUsers(req: Request, res: Response) {
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '20'), 10) || 20));
  const result = await usersService.listUsers(page, limit);
  res.status(200).json({ success: true, data: result });
}

export async function updateRole(req: Request, res: Response) {
  const user = await usersService.updateUserRole(String(req.params.id), req.body.role);
  res.status(200).json({ success: true, data: user });
}

export async function updateStatus(req: Request, res: Response) {
  const user = await usersService.updateUserStatus(String(req.params.id), req.body.isActive);
  res.status(200).json({ success: true, data: user });
}
