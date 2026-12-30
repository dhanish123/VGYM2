import { Trainer } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { NotFoundError } from '../../utils/AppError';

function parseAvailability(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toTrainerDTO(t: Trainer) {
  return {
    id: t.id,
    name: t.name,
    specialty: t.specialty,
    experienceYears: t.experienceYears,
    hourlyRate: Number(t.hourlyRate),
    rating: Number(t.rating),
    availability: parseAvailability(t.availabilityJson),
    imageUrl: t.imageUrl,
    audioUrl: t.audioUrl,
    isActive: t.isActive,
  };
}

export async function listTrainers(includeInactive = false) {
  const items = await prisma.trainer.findMany({
    where: includeInactive ? {} : { isActive: true },
    orderBy: { createdAt: 'asc' },
  });
  return items.map(toTrainerDTO);
}

export async function getTrainerById(id: string) {
  const trainer = await prisma.trainer.findUnique({ where: { id } });
  if (!trainer) throw new NotFoundError('Trainer not found');
  return toTrainerDTO(trainer);
}

export async function createTrainer(data: {
  name: string;
  specialty: string;
  experienceYears?: number;
  hourlyRate: number;
  rating?: number;
  availability?: string[];
  imageUrl?: string | null;
  audioUrl?: string | null;
  isActive?: boolean;
}) {
  const created = await prisma.trainer.create({
    data: {
      name: data.name,
      specialty: data.specialty,
      experienceYears: data.experienceYears ?? 1,
      hourlyRate: data.hourlyRate,
      rating: data.rating ?? 5.0,
      availabilityJson: data.availability ? JSON.stringify(data.availability) : null,
      imageUrl: data.imageUrl ?? null,
      audioUrl: data.audioUrl ?? null,
      isActive: data.isActive ?? true,
    },
  });
  return toTrainerDTO(created);
}

export async function updateTrainer(
  id: string,
  data: {
    name?: string;
    specialty?: string;
    experienceYears?: number;
    hourlyRate?: number;
    rating?: number;
    availability?: string[];
    imageUrl?: string | null;
    audioUrl?: string | null;
    isActive?: boolean;
  }
) {
  const existing = await prisma.trainer.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Trainer not found');

  const { availability, ...rest } = data;
  const updated = await prisma.trainer.update({
    where: { id },
    data: {
      ...rest,
      ...(availability !== undefined
        ? { availabilityJson: JSON.stringify(availability) }
        : {}),
    },
  });
  return toTrainerDTO(updated);
}

export async function deleteTrainer(id: string) {
  const existing = await prisma.trainer.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Trainer not found');

  await prisma.trainer.update({
    where: { id },
    data: { isActive: false },
  });
}
