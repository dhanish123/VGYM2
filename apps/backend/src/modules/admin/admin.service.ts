import { prisma } from '../../config/prisma';

export async function getAdminAnalyticsSummary() {
  const [
    totalUsers,
    activeServices,
    activeTrainers,
    totalBookings,
    pendingBookings,
    totalOrders,
    paidOrdersAgg,
    recentOrders,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.gymService.count({ where: { isActive: true } }),
    prisma.trainer.count({ where: { isActive: true } }),
    prisma.booking.count(),
    prisma.booking.count({ where: { status: 'PENDING' } }),
    prisma.order.count(),
    prisma.order.aggregate({
      where: { status: 'PAID' },
      _sum: { totalAmount: true },
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
      },
    }),
  ]);

  return {
    totalUsers,
    activeServices,
    activeTrainers,
    totalBookings,
    pendingBookings,
    totalOrders,
    totalRevenue: Number(paidOrdersAgg._sum.totalAmount || 0),
    recentOrders: recentOrders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: `${o.user.firstName} ${o.user.lastName}`.trim(),
      totalAmount: Number(o.totalAmount),
      status: o.status,
      createdAt: o.createdAt.toISOString(),
    })),
  };
}
