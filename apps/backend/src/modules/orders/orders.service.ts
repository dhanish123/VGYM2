import { z } from 'zod';
import { OrderStatus } from '@vgym/shared';
import { prisma } from '../../config/prisma';
import { NotFoundError } from '../../utils/AppError';

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED', 'CANCELLED']),
});

export async function listMyOrders(userId: string) {
  const orders = await prisma.order.findMany({
    where: { userId },
    include: {
      items: {
        include: {
          service: { select: { id: true, title: true, imageUrl: true } },
        },
      },
      payments: {
        select: {
          id: true,
          razorpayOrderId: true,
          razorpayPaymentId: true,
          status: true,
          amount: true,
          currency: true,
          createdAt: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    totalAmount: Number(o.totalAmount),
    status: o.status as OrderStatus,
    shippingAddress: JSON.parse(o.shippingAddressJson),
    items: o.items.map((i) => ({
      id: i.id,
      serviceId: i.serviceId,
      title: i.service.title,
      imageUrl: i.service.imageUrl,
      quantity: i.quantity,
      unitPrice: Number(i.unitPrice),
    })),
    payments: o.payments.map((p) => ({
      ...p,
      amount: Number(p.amount),
      createdAt: p.createdAt.toISOString(),
    })),
    createdAt: o.createdAt.toISOString(),
  }));
}

export async function listAllOrders() {
  const orders = await prisma.order.findMany({
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true } },
      items: { include: { service: { select: { title: true } } } },
      payments: { select: { razorpayOrderId: true, razorpayPaymentId: true, status: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    userId: o.userId,
    customerName: `${o.user.firstName} ${o.user.lastName}`.trim(),
    customerEmail: o.user.email,
    totalAmount: Number(o.totalAmount),
    status: o.status as OrderStatus,
    itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
    paymentStatus: o.payments[0]?.status ?? 'NONE',
    createdAt: o.createdAt.toISOString(),
  }));
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new NotFoundError('Order not found');

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });

  return {
    id: updated.id,
    orderNumber: updated.orderNumber,
    status: updated.status as OrderStatus,
  };
}
