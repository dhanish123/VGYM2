import { Request, Response } from 'express';
import * as servicesService from './services.service';

export async function list(req: Request, res: Response) {
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const includeInactive = req.user?.role === 'ADMIN' && req.query.includeInactive === 'true';

  const items = await servicesService.listServices({ search, category, includeInactive });
  res.status(200).json({ success: true, data: items });
}

export async function getOne(req: Request, res: Response) {
  const item = await servicesService.getServiceById(String(req.params.id));
  res.status(200).json({ success: true, data: item });
}

export async function create(req: Request, res: Response) {
  const item = await servicesService.createService(req.body);
  res.status(201).json({ success: true, data: item });
}

export async function update(req: Request, res: Response) {
  const item = await servicesService.updateService(String(req.params.id), req.body);
  res.status(200).json({ success: true, data: item });
}

export async function remove(req: Request, res: Response) {
  await servicesService.deleteService(String(req.params.id));
  res.status(200).json({ success: true, message: 'Service deactivated' });
}
