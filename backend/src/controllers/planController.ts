import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database.js';
import { AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { createPlanSchema, updatePlanSchema } from '../validators/planValidator.js';

export const getPlans = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { includeInactive } = req.query;

    const where: any = {};
    if (includeInactive !== 'true') {
      where.isActive = true;
    }

    const plans = await prisma.membershipPlan.findMany({
      where,
      orderBy: [
        { isBestSeller: 'desc' },
        { price: 'asc' },
      ],
    });

    res.json({
      plans: plans.map(p => ({
        ...p,
        price: p.price.toString(),
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const getPlan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const plan = await prisma.membershipPlan.findUnique({
      where: { id },
      include: {
        _count: {
          select: { memberships: true },
        },
      },
    });

    if (!plan) {
      throw new AppError('Plan not found', 404);
    }

    res.json({
      plan: {
        ...plan,
        price: plan.price.toString(),
        activeMemberships: plan._count.memberships,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createPlan = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = createPlanSchema.parse(req.body);

    const plan = await prisma.membershipPlan.create({
      data: {
        name: data.name,
        description: data.description,
        durationMonths: data.durationMonths,
        price: data.price,
        coursesPerMonth: data.coursesPerMonth,
        features: data.features || [],
        isBestSeller: data.isBestSeller || false,
      },
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'CREATE',
          entity: 'MembershipPlan',
          entityId: plan.id,
          newValues: { name: plan.name, price: plan.price.toString() },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.status(201).json({
      message: 'Plan created successfully',
      plan: {
        ...plan,
        price: plan.price.toString(),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updatePlan = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const data = updatePlanSchema.parse(req.body);

    const existingPlan = await prisma.membershipPlan.findUnique({
      where: { id },
    });

    if (!existingPlan) {
      throw new AppError('Plan not found', 404);
    }

    const plan = await prisma.membershipPlan.update({
      where: { id },
      data,
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'UPDATE',
          entity: 'MembershipPlan',
          entityId: plan.id,
          oldValues: { ...existingPlan, price: existingPlan.price.toString() },
          newValues: data,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.json({
      message: 'Plan updated successfully',
      plan: {
        ...plan,
        price: plan.price.toString(),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deletePlan = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const plan = await prisma.membershipPlan.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            memberships: {
              where: { status: 'ACTIVE' },
            },
          },
        },
      },
    });

    if (!plan) {
      throw new AppError('Plan not found', 404);
    }

    // Check if plan has active memberships
    if (plan._count.memberships > 0) {
      // Soft delete - deactivate
      await prisma.membershipPlan.update({
        where: { id },
        data: { isActive: false },
      });

      res.json({
        message: 'Plan deactivated (has active memberships)',
      });
      return;
    }

    // Hard delete if no active memberships
    await prisma.membershipPlan.delete({
      where: { id },
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'DELETE',
          entity: 'MembershipPlan',
          entityId: id,
          oldValues: { name: plan.name },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.json({ message: 'Plan deleted successfully' });
  } catch (error) {
    next(error);
  }
};
