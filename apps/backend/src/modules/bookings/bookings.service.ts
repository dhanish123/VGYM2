import { prisma } from '../../config/prisma';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../../utils/AppError';
import { BookingStatus } from '@vgym/shared';

export async function listMyBookings(userId: string) {
  const bookings = await prisma.booking.findMany({
    where: { userId },
    include: {
      trainer: {
        select: { id: true, name: true, specialty: true, hourlyRate: true },
      },
    },
    orderBy: { startTime: 'asc' },
  });

  return bookings.map((b) => ({
    id: b.id,
    userId: b.userId,
    trainerId: b.trainerId,
    trainerName: b.trainer.name,
    trainerSpecialty: b.trainer.specialty,
    sessionType: b.sessionType,
    startTime: b.startTime.toISOString(),
    endTime: b.endTime.toISOString(),
    status: b.status as BookingStatus,
    notes: b.notes,
    createdAt: b.createdAt.toISOString(),
  }));
}

export async function listAllBookings() {
  const bookings = await prisma.booking.findMany({
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true } },
      trainer: { select: { id: true, name: true, specialty: true } },
    },
    orderBy: { startTime: 'desc' },
  });

  return bookings.map((b) => ({
    id: b.id,
    userId: b.userId,
    userName: `${b.user.firstName} ${b.user.lastName}`.trim(),
    userEmail: b.user.email,
    trainerId: b.trainerId,
    trainerName: b.trainer.name,
    sessionType: b.sessionType,
    startTime: b.startTime.toISOString(),
    endTime: b.endTime.toISOString(),
    status: b.status as BookingStatus,
    notes: b.notes,
    createdAt: b.createdAt.toISOString(),
  }));
}

export async function createBooking(
  userId: string,
  data: {
    trainerId: string;
    sessionType: string;
    startTime: string;
    endTime: string;
    notes?: string;
  }
) {
  const start = new Date(data.startTime);
  const end = new Date(data.endTime);

  if (end <= start) {
    throw new ValidationError('End time must be after start time');
  }

  const trainer = await prisma.trainer.findUnique({ where: { id: data.trainerId } });
  if (!trainer || !trainer.isActive) {
    throw new NotFoundError('Trainer not found or inactive');
  }

  const overlapping = await prisma.booking.findFirst({
    where: {
      trainerId: data.trainerId,
      status: { in: ['PENDING', 'CONFIRMED'] },
      startTime: { lt: end },
      endTime: { gt: start },
    },
  });

  if (overlapping) {
    throw new ConflictError('Trainer is already booked during this time slot');
  }

  const created = await prisma.booking.create({
    data: {
      userId,
      trainerId: data.trainerId,
      sessionType: data.sessionType,
      startTime: start,
      endTime: end,
      notes: data.notes,
      status: 'PENDING',
    },
    include: {
      trainer: { select: { id: true, name: true, specialty: true } },
    },
  });

  return {
    id: created.id,
    userId: created.userId,
    trainerId: created.trainerId,
    trainerName: created.trainer.name,
    trainerSpecialty: created.trainer.specialty,
    sessionType: created.sessionType,
    startTime: created.startTime.toISOString(),
    endTime: created.endTime.toISOString(),
    status: created.status as BookingStatus,
    notes: created.notes,
    createdAt: created.createdAt.toISOString(),
  };
}

export async function cancelMyBooking(bookingId: string, userId: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new NotFoundError('Booking not found');
  if (booking.userId !== userId) {
    throw new ForbiddenError('You can only cancel your own bookings');
  }

  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: 'CANCELLED' },
  });

  return { id: updated.id, status: updated.status as BookingStatus };
}

export async function updateBookingStatus(bookingId: string, status: BookingStatus) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new NotFoundError('Booking not found');

  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: { status },
  });

  return { id: updated.id, status: updated.status as BookingStatus };
}
