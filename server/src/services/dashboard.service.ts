import prisma from "../lib/prisma";

export const getDashboardStats = async () => {
  const now = new Date();

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);

  const [
    totalClients,
    activeClients,
    totalAppointments,
    todayAppointments,
    totalPayments,
    paymentsAggregate,
    recentClients,
    recentAppointments,
    recentPayments,
  ] = await Promise.all([
    prisma.client.count(),

    prisma.client.count({
      where: {
        isActive: true,
      },
    }),

    prisma.appointment.count(),

    prisma.appointment.count({
      where: {
        startTime: {
          gte: startOfToday,
          lte: endOfToday,
        },
      },
    }),

    prisma.payment.count(),

    prisma.payment.aggregate({
      _sum: {
        amount: true,
      },
      where: {
        status: "PAID",
      },
    }),

    prisma.client.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    }),

    prisma.appointment.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
      include: {
        client: true,
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    }),

    prisma.payment.findMany({
      orderBy: {
        paymentDate: "desc",
      },
      take: 5,
      include: {
        client: true,
        recordedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    }),
  ]);

  return {
    stats: {
      totalClients,
      activeClients,
      totalAppointments,
      todayAppointments,
      totalPayments,
      totalRevenue: paymentsAggregate._sum.amount ?? 0,
    },
    recentClients,
    recentAppointments,
    recentPayments,
  };
};