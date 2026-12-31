/// <reference types="express" />
/// <reference types="multer" />

import crypto from 'crypto';
import path from 'path';
import { prisma } from '../../config/prisma';
import { env } from '../../config/env';
import {
  deleteFromS3,
  getPresignedDownloadUrl,
  isS3Configured,
  uploadBufferToS3,
} from '../../config/s3';
import {
  AppError,
  ForbiddenError,
  NotFoundError,
} from '../../utils/AppError';
import { UserRole } from '@vgym/shared';

export async function saveUploadedFile(
  userId: string,
  file: Express.Multer.File,
  purpose = 'DOCUMENT'
) {
  const safePurpose = ['PROFILE', 'DOCUMENT', 'SERVICE_IMAGE'].includes(purpose)
    ? purpose
    : 'DOCUMENT';
  const ext = path.extname(file.originalname).toLowerCase();
  const s3Key = `uploads/${userId}/${Date.now()}-${crypto.randomUUID()}${ext}`;

  let s3Url: string;
  if (isS3Configured) {
    s3Url = await uploadBufferToS3({
      key: s3Key,
      body: file.buffer,
      contentType: file.mimetype,
    });
  } else if (env.NODE_ENV === 'production') {
    throw new AppError('Cloud storage is not configured', 503, 'STORAGE_UNAVAILABLE');
  } else {
    s3Url = `local-stub://${s3Key}`;
  }

  const record = await prisma.uploadedFile.create({
    data: {
      userId,
      originalName: file.originalname,
      s3Key,
      s3Url,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      purpose: safePurpose,
    },
  });

  return {
    id: record.id,
    originalName: record.originalName,
    s3Key: record.s3Key,
    s3Url: record.s3Url,
    mimeType: record.mimeType,
    sizeBytes: record.sizeBytes,
    purpose: record.purpose,
    createdAt: record.createdAt.toISOString(),
  };
}

export async function listMyUploads(userId: string) {
  const items = await prisma.uploadedFile.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

  return items.map((f) => ({
    id: f.id,
    originalName: f.originalName,
    s3Key: f.s3Key,
    s3Url: f.s3Url,
    mimeType: f.mimeType,
    sizeBytes: f.sizeBytes,
    purpose: f.purpose,
    createdAt: f.createdAt.toISOString(),
  }));
}

export async function getDownloadUrl(fileId: string, userId: string, role: UserRole) {
  const record = await prisma.uploadedFile.findUnique({ where: { id: fileId } });
  if (!record) throw new NotFoundError('File not found');
  if (record.userId !== userId && role !== 'ADMIN') {
    throw new ForbiddenError('You do not have access to this file');
  }

  if (!isS3Configured) {
    return { url: record.s3Url };
  }

  const url = await getPresignedDownloadUrl(record.s3Key);
  return { url };
}

export async function deleteUploadedFile(fileId: string, userId: string, role: UserRole) {
  const record = await prisma.uploadedFile.findUnique({ where: { id: fileId } });
  if (!record) throw new NotFoundError('File not found');
  if (record.userId !== userId && role !== 'ADMIN') {
    throw new ForbiddenError('You can only delete your own files');
  }

  await deleteFromS3(record.s3Key);
  await prisma.uploadedFile.delete({ where: { id: fileId } });
}
