import { prisma } from '../../config/prisma';
import { ForbiddenError, NotFoundError } from '../../utils/AppError';
import { UserRole } from '@vgym/shared';

export async function listReviewsByService(serviceId: string) {
  const reviews = await prisma.review.findMany({
    where: { serviceId },
    include: {
      user: {
        select: { id: true, firstName: true, lastName: true, avatarUrl: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return reviews.map((r) => ({
    id: r.id,
    serviceId: r.serviceId,
    userId: r.userId,
    authorName: `${r.user.firstName} ${r.user.lastName}`.trim(),
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function createReview(
  userId: string,
  serviceId: string,
  data: { rating: number; comment: string }
) {
  const service = await prisma.gymService.findUnique({ where: { id: serviceId } });
  if (!service) {
    throw new NotFoundError('Service not found');
  }

  const created = await prisma.review.create({
    data: {
      userId,
      serviceId,
      rating: data.rating,
      comment: data.comment,
    },
    include: {
      user: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });

  return {
    id: created.id,
    serviceId: created.serviceId,
    userId: created.userId,
    authorName: `${created.user.firstName} ${created.user.lastName}`.trim(),
    rating: created.rating,
    comment: created.comment,
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
  };
}

export async function updateReview(
  reviewId: string,
  userId: string,
  role: UserRole,
  data: { rating?: number; comment?: string }
) {
  const existing = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!existing) throw new NotFoundError('Review not found');

  if (existing.userId !== userId && role !== 'ADMIN') {
    throw new ForbiddenError('You can only edit your own reviews');
  }

  const updated = await prisma.review.update({
    where: { id: reviewId },
    data,
    include: {
      user: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });

  return {
    id: updated.id,
    serviceId: updated.serviceId,
    userId: updated.userId,
    authorName: `${updated.user.firstName} ${updated.user.lastName}`.trim(),
    rating: updated.rating,
    comment: updated.comment,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  };
}

export async function deleteReview(reviewId: string, userId: string, role: UserRole) {
  const existing = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!existing) throw new NotFoundError('Review not found');

  if (existing.userId !== userId && role !== 'ADMIN') {
    throw new ForbiddenError('You can only delete your own reviews');
  }

  await prisma.review.delete({ where: { id: reviewId } });
}
