import { Request, Response } from 'express';
import { UnauthorizedError, ValidationError } from '../../utils/AppError';
import * as uploadsService from './uploads.service';

export async function upload(req: Request, res: Response) {
  if (!req.user) throw new UnauthorizedError();
  if (!req.file) {
    throw new ValidationError('No file provided in field "file"');
  }

  const purpose = typeof req.body?.purpose === 'string' ? req.body.purpose : 'DOCUMENT';
  const result = await uploadsService.saveUploadedFile(req.user.id, req.file, purpose);

  res.status(201).json({
    success: true,
    data: result,
  });
}

export async function listMy(req: Request, res: Response) {
  if (!req.user) throw new UnauthorizedError();
  const items = await uploadsService.listMyUploads(req.user.id);
  res.status(200).json({ success: true, data: items });
}

export async function getDownloadUrl(req: Request, res: Response) {
  if (!req.user) throw new UnauthorizedError();
  const result = await uploadsService.getDownloadUrl(
    String(req.params.id),
    req.user.id,
    req.user.role
  );
  res.status(200).json({ success: true, data: result });
}

export async function remove(req: Request, res: Response) {
  if (!req.user) throw new UnauthorizedError();
  await uploadsService.deleteUploadedFile(
    String(req.params.id),
    req.user.id,
    req.user.role
  );
  res.status(200).json({ success: true, message: 'File deleted' });
}
