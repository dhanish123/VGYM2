import { Request, Response } from 'express';
import * as trainersService from './trainers.service';

export async function list(req: Request, res: Response) {
  const includeInactive = req.user?.role === 'ADMIN' && req.query.includeInactive === 'true';
  const items = await trainersService.listTrainers(includeInactive);
  res.status(200).json({ success: true, data: items });
}

export async function getOne(req: Request, res: Response) {
  const item = await trainersService.getTrainerById(String(req.params.id));
  res.status(200).json({ success: true, data: item });
}

export async function create(req: Request, res: Response) {
  const item = await trainersService.createTrainer(req.body);
  res.status(201).json({ success: true, data: item });
}

export async function update(req: Request, res: Response) {
  const item = await trainersService.updateTrainer(String(req.params.id), req.body);
  res.status(200).json({ success: true, data: item });
}

export async function remove(req: Request, res: Response) {
  await trainersService.deleteTrainer(String(req.params.id));
  res.status(200).json({ success: true, message: 'Trainer deactivated' });
}
