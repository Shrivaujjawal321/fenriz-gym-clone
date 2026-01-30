import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database.js';
import { Decimal } from '@prisma/client/runtime/library';

export const getDashboardSummary = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    // Run all queries in parallel
    const [
      totalMembers,
      activeMembers,
      expiredMembers,
      suspendedMembers,
      expiringIn7Days,
      expiringIn30Days,
      todayPayments,
      monthPayments,
      totalPlans,
      totalTrainers,
      totalStaff,
      recentMembers,
      recentPayments,
    ] = await Promise.all([
      // Member counts
      prisma.member.count(),
      prisma.member.count({ where: { status: 'ACTIVE' } }),
      prisma.member.count({ where: { status: 'EXPIRED' } }),
      prisma.member.count({ where: { status: 'SUSPENDED' } }),

      // Expiring memberships
      prisma.membershipHistory.count({
        where: {
          status: 'ACTIVE',
          endDate: {
            gte: now,
            lte: in7Days,
          },
        },
      }),
      prisma.membershipHistory.count({
        where: {
          status: 'ACTIVE',
          endDate: {
            gte: now,
            lte: in30Days,
          },
        },
      }),

      // Today's revenue
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: {
          status: 'COMPLETED',
          paymentDate: { gte: startOfToday },
        },
      }),

      // This month's revenue
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: {
          status: 'COMPLETED',
          paymentDate: { gte: startOfMonth },
        },
      }),

      // Counts
      prisma.membershipPlan.count({ where: { isActive: true } }),
      prisma.trainer.count({ where: { isActive: true } }),
      prisma.staff.count({ where: { isActive: true } }),

      // Recent members (last 5)
      prisma.member.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          memberNumber: true,
          firstName: true,
          lastName: true,
          email: true,
          status: true,
          joinDate: true,
        },
      }),

      // Recent payments (last 5)
      prisma.payment.findMany({
        take: 5,
        orderBy: { paymentDate: 'desc' },
        include: {
          member: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
    ]);

    res.json({
      members: {
        total: totalMembers,
        active: activeMembers,
        expired: expiredMembers,
        suspended: suspendedMembers,
        inactive: totalMembers - activeMembers - expiredMembers - suspendedMembers,
      },
      expiring: {
        in7Days: expiringIn7Days,
        in30Days: expiringIn30Days,
      },
      revenue: {
        today: todayPayments._sum.amount?.toString() || '0',
        thisMonth: monthPayments._sum.amount?.toString() || '0',
      },
      counts: {
        plans: totalPlans,
        trainers: totalTrainers,
        staff: totalStaff,
      },
      recent: {
        members: recentMembers,
        payments: recentPayments.map(p => ({
          ...p,
          amount: p.amount.toString(),
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getExpiringMembers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { days = '7' } = req.query;
    const daysNum = parseInt(days as string, 10) || 7;

    const now = new Date();
    const futureDate = new Date(now.getTime() + daysNum * 24 * 60 * 60 * 1000);

    const expiringMemberships = await prisma.membershipHistory.findMany({
      where: {
        status: 'ACTIVE',
        endDate: {
          gte: now,
          lte: futureDate,
        },
      },
      include: {
        member: {
          select: {
            id: true,
            memberNumber: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        plan: {
          select: {
            name: true,
          },
        },
      },
      orderBy: { endDate: 'asc' },
    });

    res.json({
      count: expiringMemberships.length,
      memberships: expiringMemberships.map(m => ({
        ...m,
        price: m.price.toString(),
        daysUntilExpiry: Math.ceil((m.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
      })),
    });
  } catch (error) {
    next(error);
  }
};
