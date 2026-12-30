import { GymService } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { NotFoundError } from '../../utils/AppError';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseJsonArray<T>(raw: string | null): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toServiceDTO(svc: GymService) {
  return {
    id: svc.id,
    title: svc.title,
    slug: svc.slug,
    description: svc.description,
    category: svc.category,
    price: Number(svc.price),
    imageUrl: svc.imageUrl,
    stock: svc.stock,
    features: parseJsonArray<string>(svc.featuresJson),
    sales: parseJsonArray<{ month: number; value: number }>(svc.salesJson),
    isActive: svc.isActive,
    createdAt: svc.createdAt.toISOString(),
  };
}

export async function listServices(filters?: {
  search?: string;
  category?: string;
  includeInactive?: boolean;
}) {
  const where: Record<string, unknown> = {};
  if (!filters?.includeInactive) {
    where.isActive = true;
  }
  if (filters?.category) {
    where.category = filters.category;
  }
  if (filters?.search) {
    where.OR = [
      { title: { contains: filters.search } },
      { description: { contains: filters.search } },
    ];
  }

  const items = await prisma.gymService.findMany({
    where,
    orderBy: { createdAt: 'asc' },
  });
  return items.map(toServiceDTO);
}

export async function getServiceById(idOrSlug: string) {
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
  const service = await prisma.gymService.findFirst({
    where: isUuid ? { id: idOrSlug } : { slug: idOrSlug },
  });

  if (!service) {
    throw new NotFoundError('Service not found');
  }
  return toServiceDTO(service);
}

export async function createService(data: {
  title: string;
  slug?: string;
  description: string;
  category: string;
  price: number;
  imageUrl?: string | null;
  stock?: number;
  features?: string[];
  isActive?: boolean;
}) {
  const slug = data.slug || `${slugify(data.title)}-${Date.now().toString(36)}`;
  const created = await prisma.gymService.create({
    data: {
      title: data.title,
      slug,
      description: data.description,
      category: data.category,
      price: data.price,
      imageUrl: data.imageUrl ?? null,
      stock: data.stock ?? 10,
      featuresJson: data.features ? JSON.stringify(data.features) : null,
      isActive: data.isActive ?? true,
    },
  });
  return toServiceDTO(created);
}

export async function updateService(
  id: string,
  data: {
    title?: string;
    slug?: string;
    description?: string;
    category?: string;
    price?: number;
    imageUrl?: string | null;
    stock?: number;
    features?: string[];
    isActive?: boolean;
  }
) {
  const existing = await prisma.gymService.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Service not found');

  const { features, ...rest } = data;
  const updated = await prisma.gymService.update({
    where: { id },
    data: {
      ...rest,
      ...(features !== undefined ? { featuresJson: JSON.stringify(features) } : {}),
    },
  });
  return toServiceDTO(updated);
}

export async function deleteService(id: string) {
  const existing = await prisma.gymService.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Service not found');

  await prisma.gymService.update({
    where: { id },
    data: { isActive: false },
  });
}
