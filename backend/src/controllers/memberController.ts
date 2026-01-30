import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database.js';
import { AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  createMemberSchema,
  updateMemberSchema,
  memberQuerySchema,
  addMembershipSchema,
} from '../validators/memberValidator.js';

// Generate unique member number
const generateMemberNumber = async (): Promise<string> => {
  const lastMember = await prisma.member.findFirst({
    orderBy: { createdAt: 'desc' },
    select: { memberNumber: true },
  });

  let nextNumber = 1001;
  if (lastMember) {
    const lastNumber = parseInt(lastMember.memberNumber.replace('FG-', ''), 10);
    nextNumber = lastNumber + 1;
  }

  return `FG-${nextNumber.toString().padStart(4, '0')}`;
};

export const getMembers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const query = memberQuerySchema.parse(req.query);
    const { page, limit, search, status, sortBy, sortOrder } = query;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { memberNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    // Build orderBy
    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [members, total] = await Promise.all([
      prisma.member.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          memberships: {
            where: { status: 'ACTIVE' },
            take: 1,
            include: {
              plan: {
                select: { name: true },
              },
            },
            orderBy: { endDate: 'desc' },
          },
        },
      }),
      prisma.member.count({ where }),
    ]);

    res.json({
      members: members.map(m => ({
        ...m,
        currentPlan: m.memberships[0]?.plan?.name || null,
        membershipEnds: m.memberships[0]?.endDate || null,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMember = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const member = await prisma.member.findUnique({
      where: { id },
      include: {
        memberships: {
          include: {
            plan: {
              select: { id: true, name: true, durationMonths: true },
            },
          },
          orderBy: { startDate: 'desc' },
        },
        payments: {
          take: 10,
          orderBy: { paymentDate: 'desc' },
        },
        invoices: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!member) {
      throw new AppError('Member not found', 404);
    }

    res.json({
      member: {
        ...member,
        memberships: member.memberships.map(m => ({
          ...m,
          price: m.price.toString(),
        })),
        payments: member.payments.map(p => ({
          ...p,
          amount: p.amount.toString(),
        })),
        invoices: member.invoices.map(i => ({
          ...i,
          amount: i.amount.toString(),
          tax: i.tax.toString(),
          total: i.total.toString(),
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createMember = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = createMemberSchema.parse(req.body);

    const existingMember = await prisma.member.findUnique({
      where: { email: data.email },
    });

    if (existingMember) {
      throw new AppError('A member with this email already exists', 409);
    }

    const memberNumber = await generateMemberNumber();

    const member = await prisma.member.create({
      data: {
        ...data,
        memberNumber,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
      },
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'CREATE',
          entity: 'Member',
          entityId: member.id,
          newValues: { memberNumber, email: member.email },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.status(201).json({
      message: 'Member created successfully',
      member,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMember = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const data = updateMemberSchema.parse(req.body);

    const existingMember = await prisma.member.findUnique({
      where: { id },
    });

    if (!existingMember) {
      throw new AppError('Member not found', 404);
    }

    // Check email uniqueness if updating email
    if (data.email && data.email !== existingMember.email) {
      const emailExists = await prisma.member.findUnique({
        where: { email: data.email },
      });
      if (emailExists) {
        throw new AppError('A member with this email already exists', 409);
      }
    }

    const member = await prisma.member.update({
      where: { id },
      data: {
        ...data,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
      },
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'UPDATE',
          entity: 'Member',
          entityId: member.id,
          oldValues: existingMember,
          newValues: data,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.json({
      message: 'Member updated successfully',
      member,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMember = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const member = await prisma.member.findUnique({
      where: { id },
    });

    if (!member) {
      throw new AppError('Member not found', 404);
    }

    // Soft delete - set status to INACTIVE
    await prisma.member.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'DELETE',
          entity: 'Member',
          entityId: id,
          oldValues: { status: member.status },
          newValues: { status: 'INACTIVE' },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.json({ message: 'Member deactivated successfully' });
  } catch (error) {
    next(error);
  }
};

export const getMembershipHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const member = await prisma.member.findUnique({
      where: { id },
      select: { id: true, memberNumber: true, firstName: true, lastName: true },
    });

    if (!member) {
      throw new AppError('Member not found', 404);
    }

    const memberships = await prisma.membershipHistory.findMany({
      where: { memberId: id },
      include: {
        plan: {
          select: { id: true, name: true, durationMonths: true },
        },
      },
      orderBy: { startDate: 'desc' },
    });

    res.json({
      member,
      memberships: memberships.map(m => ({
        ...m,
        price: m.price.toString(),
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const addMembership = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const data = addMembershipSchema.parse(req.body);

    const [member, plan] = await Promise.all([
      prisma.member.findUnique({ where: { id } }),
      prisma.membershipPlan.findUnique({ where: { id: data.planId } }),
    ]);

    if (!member) {
      throw new AppError('Member not found', 404);
    }

    if (!plan) {
      throw new AppError('Membership plan not found', 404);
    }

    const startDate = new Date(data.startDate);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + plan.durationMonths);

    // Expire any currently active memberships
    await prisma.membershipHistory.updateMany({
      where: {
        memberId: id,
        status: 'ACTIVE',
      },
      data: { status: 'EXPIRED' },
    });

    // Create new membership
    const membership = await prisma.membershipHistory.create({
      data: {
        memberId: id,
        planId: plan.id,
        startDate,
        endDate,
        price: data.price || plan.price,
        status: 'ACTIVE',
      },
      include: {
        plan: {
          select: { name: true },
        },
      },
    });

    // Update member status to ACTIVE
    await prisma.member.update({
      where: { id },
      data: { status: 'ACTIVE' },
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'ADD_MEMBERSHIP',
          entity: 'Member',
          entityId: id,
          newValues: { planId: plan.id, planName: plan.name, startDate, endDate },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.status(201).json({
      message: 'Membership added successfully',
      membership: {
        ...membership,
        price: membership.price.toString(),
      },
    });
  } catch (error) {
    next(error);
  }
};
